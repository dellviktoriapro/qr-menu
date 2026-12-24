package io.github.dellviktoriapro.restaurant;

import android.os.Build;
import android.util.Base64;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.io.ByteArrayOutputStream;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import org.json.JSONObject;

@CapacitorPlugin(name="CafePrinter", permissions={
    @Permission(alias="lan",strings={"android.permission.ACCESS_LOCAL_NETWORK"})
})
public class CafePrinter extends Plugin {
    private final ScheduledExecutorService timer = Executors.newSingleThreadScheduledExecutor();

    @PluginMethod
    public void keepAwake(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            if (Boolean.TRUE.equals(call.getBoolean("active"))) {
                getActivity().getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            } else {
                getActivity().getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            }
            call.resolve();
        });
    }

    @PluginMethod
    public void send(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 37 && getPermissionState("lan") != PermissionState.GRANTED) {
            requestPermissionForAlias("lan",call,"permitted");
            return;
        }
        print(call);
    }

    @PermissionCallback
    private void permitted(PluginCall call) {
        if (getPermissionState("lan")==PermissionState.GRANTED) print(call);
        else finish(call,"failed");
    }

    private void finish(PluginCall call,String state) {
        JSObject result = new JSObject();
        result.put("state",state);
        call.resolve(result);
    }

    // No DNS or caller-supplied command streams. Accept only private IPv4 and
    // fixed-width monochrome pages. The plugin supplies the ESC/POS envelope.
    static InetAddress target(String host) throws Exception {
        if (host==null || !host.matches("[0-9]{1,3}(\\.[0-9]{1,3}){3}")) throw new IllegalArgumentException();
        String[] parts=host.split("\\.");
        byte[] octets=new byte[4];
        for(int i=0;i<4;i++){
            int part=Integer.parseInt(parts[i]);
            if(part>255 || !Integer.toString(part).equals(parts[i])) throw new IllegalArgumentException();
            octets[i]=(byte)part;
        }
        InetAddress address=InetAddress.getByAddress(octets);
        if(!address.isSiteLocalAddress())throw new IllegalArgumentException();
        return address;
    }

    static byte[] packet(JSArray pages) throws Exception {
        if(pages==null || pages.length()==0 || pages.length()>100)throw new IllegalArgumentException();
        ByteArrayOutputStream out=new ByteArrayOutputStream();
        for(int i=0;i<pages.length();i++){
            JSONObject page=pages.getJSONObject(i);
            int width=page.getInt("width");
            String data=page.getString("data");
            if((width!=48 && width!=72) || data.length()>2800000)throw new IllegalArgumentException();
            byte[] bits=Base64.decode(data,Base64.NO_WRAP);
            int height=bits.length/width;
            if(height<1 || height>16000 || bits.length%width!=0 || out.size()+bits.length>2100000)
                throw new IllegalArgumentException();
            out.write(new byte[]{27,64,29,118,48,0,(byte)width,0,(byte)height,(byte)(height>>8)});
            out.write(bits);
            out.write(new byte[]{10,10,10,29,86,0});
        }
        return out.toByteArray();
    }

    private void print(PluginCall call) {
        getBridge().execute(()->{
            boolean writing=false;
            try(Socket socket=new Socket()){
                InetAddress host=target(call.getString("host"));
                int port=call.getInt("port",0);
                if(port<1024 || port>65535)throw new IllegalArgumentException();
                byte[] bytes=packet(call.getArray("pages"));
                socket.connect(new InetSocketAddress(host,port),7000);
                var deadline=timer.schedule(()->{
                    try{socket.close();}catch(Exception ignored){}
                },15000,TimeUnit.MILLISECONDS);
                try{
                    writing=true;
                    socket.getOutputStream().write(bytes);
                    socket.getOutputStream().flush();
                    socket.shutdownOutput();
                }finally{deadline.cancel(false);}
            }catch(Exception e){
                finish(call,writing?"uncertain":"failed");
                return;
            }
            finish(call,"sent");
        });
    }

    @Override
    protected void handleOnDestroy(){
        timer.shutdownNow();
        super.handleOnDestroy();
    }
}
