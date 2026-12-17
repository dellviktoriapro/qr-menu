// The direction is a full visual language, not just a fixed accent colour.
const THEMES=[
 {id:'atelier',letter:'А',name:'Лазурная терраса',note:'Лазурный берег, сливочный и терракота',colors:['#243A4D','#86A7B8','#C96E53','#F0DFCC'],vars:{signal:'#B85D43',signalInk:'#FFF8EF',signalText:'#B85D43',navBlue:'#6C92A6',frame:'#243A4D',frameInk:'#FFF8EF',block1:'#86A7B8',block1Ink:'#173442',block2:'#C96E53',block2Ink:'#FFF8EF',block3:'#F0DFCC',block3Ink:'#243A4D',block4:'#D7A379',block4Ink:'#33241E',ground:'#DCE9E8',surface:'#F8F2E9',raised:'#FFFDFC',ink:'#243A4D',muted:'#405D69',line:'#BFCFCE',accent:'#C96E53',accentInk:'#FFF8EF',secondary:'#6C92A6',soft:'#E8F0EC'}},
 {id:'pine',letter:'Б',name:'Ночной сад',note:'Изумрудное стекло и тёплое золото',colors:['#122D26','#537962','#F1BB69','#FFF6DF'],vars:{
  signal:'#F1BB69',signalInk:'#35230F',signalText:'#FFDA91',navBlue:'#A5EBC8',frame:'#122D26',frameInk:'#FFF6DF',
  block1:'#537962',block1Ink:'#FFFFFF',block2:'#F1BB69',block2Ink:'#35230F',block3:'#254539',block3Ink:'#FFF6DF',block4:'#AD8762',block4Ink:'#171209',
  ground:'#0C241E',surface:'#153328',raised:'#254539',ink:'#FFF6DF',muted:'#D2DFD4',line:'#436154',accent:'#FFDA91',accentInk:'#35230F',secondary:'#A5EBC8',soft:'#203E35'}},
 {id:'wine',letter:'В',name:'Бархатное бордо',note:'Бордо, шампань и дымчато-синий',colors:['#29151E','#DB8084','#EDC68C','#23314A','#8FA1B1'],vars:{
  signal:'#EDC68C',signalInk:'#321E14',signalText:'#F6D9A5',navBlue:'#87AECE',frame:'#29151E',frameInk:'#FFF0DA',
  block1:'#663448',block1Ink:'#FFF0DA',block2:'#EDC68C',block2Ink:'#321E14',block3:'#3D536F',block3Ink:'#F0F7FF',block4:'#83516A',block4Ink:'#FFF7F0',
  ground:'#22121A',surface:'#341C26',raised:'#4E2835',ink:'#FFF0DA',muted:'#DBC3C0',line:'#704854',accent:'#EDC68C',accentInk:'#321E14',secondary:'#9EC1DB',soft:'#442230'}},
 {id:'sage',letter:'Г',name:'Светлый шалфей',note:'Молочный фон и прохладная зелень',colors:['#183C35','#207C68','#B9D6CA','#F8FAF7'],vars:{
  signal:'#146653',signalInk:'#FFFFFF',signalText:'#115A4D',navBlue:'#2B7664',frame:'#F5FAF7',frameInk:'#1A3732',
  block1:'#DCEBE2',block1Ink:'#135443',block2:'#146653',block2Ink:'#FFFFFF',block3:'#E7EFEB',block3Ink:'#1A3732',block4:'#C2DFD2',block4Ink:'#183C35',
  ground:'#ECF3EE',surface:'#FFFFFF',raised:'#F3F9F5',ink:'#1A3732',muted:'#49685F',line:'#CCDDD5',accent:'#116454',accentInk:'#FFFFFF',secondary:'#2B7664',soft:'#E7EFEB'}}
];
const terrace=THEMES.find(t=>t.id==='atelier');
terrace.vars.signal='#A74C37';
terrace.vars.signalInk='#FFF8EF';
terrace.vars.signalText='#A74C37';
terrace.vars.block2Ink='#101E28';
terrace.vars.accentInk='#101E28';
function applyTheme(id){const theme=THEMES.find(t=>t.id===id)||THEMES[0];Object.entries(theme.vars).forEach(([k,v])=>document.documentElement.style.setProperty('--'+k,v));document.documentElement.dataset.palette=theme.id;return theme}

function personalTheme(key,fallback){
 const id=localStorage.getItem(key);
 return THEMES.find(t=>t.id===id)||THEMES.find(t=>t.id===fallback)||THEMES[0];
}
function themePicker(container,key,fallback,onChange,vi=false){
 const section=document.createElement('section');
 section.className='personal-themes';
 const title=document.createElement('h2');
 title.textContent=vi?'Giao diện trên thiết bị này':'Оформление на этом устройстве';
 section.append(title);
 const group=document.createElement('div');
 group.className='theme-choices';
 const sync=()=>group.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.value===(localStorage.getItem(key)||'')));
 for(const t of [...THEMES,{id:'',name:vi?'Mặc định':'По умолчанию'}]){
  const button=document.createElement('button');
  button.type='button';button.value=t.id;
  button.textContent=vi?({pine:'Vườn đêm',wine:'Đỏ rượu vang',sage:'Xanh lá nhạt',atelier:'Hiên biển'}[t.id]||t.name):t.name;
  if(t.colors){
   const sample=document.createElement('i');
   sample.style.background='linear-gradient(125deg,'+t.colors.join(',')+')';
   button.prepend(sample);
  }
  button.onclick=()=>{
   if(t.id)localStorage.setItem(key,t.id);else localStorage.removeItem(key);
   sync();onChange(personalTheme(key,fallback));
   window.saveNotice?.show(vi?'Đã lưu giao diện':'Оформление сохранено на устройстве');
  };
  group.append(button);
 }
 sync();section.append(group);container.append(section);
}
