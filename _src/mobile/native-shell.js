/* Native preparation build. Never report a print/push success without transport. */
(()=>{
 'use strict';
 const bridge=window.Capacitor;
 const printing=!!bridge?.isPluginAvailable?.('CafePrinter');
 window.restaurantNative={
  version:'0.2.0',printing,push:false,
  sendReceipt(job){
   if(!printing)throw Error('PRINT_PLUGIN_MISSING');
   return bridge.nativePromise('CafePrinter','send',job);
  }
 };
 window.orderPush={
  render(host){
   const section=document.createElement('section');
   const title=document.createElement('h3');title.textContent='Уведомления';
   const status=document.createElement('p');status.textContent='В этой тестовой версии уведомления ещё не подключены. Используйте рабочее веб-приложение.';
   section.append(title,status);host.append(section);
  },
  async disableAll(){},
  async initialize(){throw Error('NATIVE_PUSH_NOT_CONFIGURED')}
 };
 // The embedded WebView has no system print dialog.
 window.print=()=>{throw Error('NATIVE_PRINTER_UNAVAILABLE')};
})();
