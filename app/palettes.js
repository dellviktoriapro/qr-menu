// The approved glass palettes share typography, readable text and one surface system.
function glassTheme(id, name, vi, note, colors, palette) {
 const {ground, surface, raised, ink, muted, line, accent, accentInk, ready, frame}=palette;
 return {
  id, name, vi, note, colors, letter:'Стекло',
  vars:{
   ground,surface,raised,ink,muted,line,accent,accentInk,secondary:ready,soft:raised,
   frame,frameInk:ink,signal:accent,signalInk:accentInk,signalText:accent,navBlue:ready,
   block1:raised,block1Ink:ink,block2:accent,block2Ink:accentInk,
   block3:surface,block3Ink:ink,block4:ready,block4Ink:frame
  }
 };
}
const THEMES=[
 glassTheme('glass-pine','Туманная хвоя','Rừng thông sương mù','Глубокая бирюза и шампань',['#153d3b','#739487','#d8c695','#e4f2e8'],{
  ground:'#123b3b',surface:'#234b4a',raised:'#365c57',ink:'#f6f8ef',muted:'#d8e5dc',line:'#81a39a',accent:'#dfcea0',accentInk:'#253733',ready:'#b9e4df',frame:'#153b3a'}),
 glassTheme('glass-olive','Оливковый шёлк','Lụa ô liu','Камень, олива и песок',['#494b40','#8f9480','#e0cfa7','#fff9ee'],{
  ground:'#505346',surface:'#555a4a',raised:'#686c57',ink:'#fff9ee',muted:'#f2ecdf',line:'#a5aa94',accent:'#e0cfa7',accentInk:'#353a30',ready:'#e2ebc7',frame:'#41463b'}),
 glassTheme('glass-aqua','Морская дымка','Sương biển','Светлый аквамарин и жемчуг',['#32645f','#97b9b7','#dceae7','#f9f7ee'],{
  ground:'#d9e7e2',surface:'#e6efea',raised:'#f4f9f4',ink:'#173d3d',muted:'#385b59',line:'#9ebbb6',accent:'#32645f',accentInk:'#fffdf3',ready:'#18574f',frame:'#e5efea'}),
 glassTheme('glass-wine','Бархатный закат','Hoàng hôn nhung','Винный оттенок и дымчато-голубой',['#453146','#826677','#c1d8ef','#e8bbba'],{
  ground:'#453146',surface:'#50384c',raised:'#694e64',ink:'#fff3f1',muted:'#ead9dd',line:'#a88da0',accent:'#e8bbba',accentInk:'#4a303f',ready:'#c1d8ef',frame:'#3b2b40'}),
 glassTheme('glass-rose','Пудровый графит','Xám phấn hồng','Графит, пыльная роза и серебро',['#55555d','#94949e','#e4bdc8','#cbdce8'],{
  ground:'#55555d',surface:'#55505e',raised:'#686573',ink:'#fff7fa',muted:'#eee2e6',line:'#ac9fab',accent:'#e4bdc8',accentInk:'#463c48',ready:'#cbdce8',frame:'#454450'}),
 glassTheme('glass-sea-light','Лазурный берег','Bờ biển xanh','Море, горы и светлый песок',['#254c50','#94bfbb','#e8efeb','#e5d5b9'],{
  ground:'#d4e6e3',surface:'#e8f1ed',raised:'#f8fbf7',ink:'#25484b',muted:'#32585c',line:'#acc7c1',accent:'#326862',accentInk:'#fffdf4',ready:'#205a56',frame:'#eaf2ed'}),
 glassTheme('glass-sea-dark','Изумрудный прибой','Sóng biển ngọc lục bảo','Море и горы в бирюзовых тонах',['#153e43','#679b96','#e4d0ae','#c4e0dc'],{
  ground:'#153e43',surface:'#234b50',raised:'#365a5c',ink:'#fafcf6',muted:'#d6e7e2',line:'#87b3ac',accent:'#e4d0ae',accentInk:'#293b39',ready:'#bce5dc',frame:'#163b42'}),
 glassTheme('glass-coast-light','Солнечный берег','Bờ biển nắng','Голубое небо, жемчуг и песок',['#2c4f66','#8cb3d6','#dae8ee','#e5cfac'],{
  ground:'#dce8ec',surface:'#edf4f5',raised:'#f9fbfa',ink:'#26475d',muted:'#30536a',line:'#a2bbc9',accent:'#376b86',accentInk:'#fffdf6',ready:'#245a67',frame:'#e6f0f3'}),
 glassTheme('glass-coast-dark','Морской вечер','Chiều trên biển','Дымчато-синий и тёплый песочный',['#1b3d52','#678dac','#d9c5a8','#c6dde5'],{
  ground:'#1d3d52',surface:'#294c64',raised:'#3c5b71',ink:'#fbf8ef',muted:'#d7e6ec',line:'#91aec3',accent:'#dfc8a4',accentInk:'#233849',ready:'#c6e4ed',frame:'#1b3d52'})
];
// Light palettes use white text on their dark readiness color.
for (const theme of THEMES.filter(t=>['glass-aqua','glass-sea-light','glass-coast-light'].includes(t.id))) theme.vars.block4Ink='#fffdf3';
// Former IDs are recognized so previously saved preferences keep working.
const LEGACY_THEMES = {pine:'glass-pine',wine:'glass-wine',atelier:'glass-aqua',sage:'glass-aqua',coast:'glass-aqua'};
function themeId(id) {
 return Object.hasOwn(LEGACY_THEMES,id) ? LEGACY_THEMES[id] : id;
}
function resolveTheme(id) {
 return THEMES.find(t=>t.id===themeId(id));
}
function applyTheme(id){const theme=resolveTheme(id)||THEMES[0];Object.entries(theme.vars).forEach(([k,v])=>document.documentElement.style.setProperty('--'+k,v));document.documentElement.dataset.palette=theme.id;return theme}

function personalTheme(key,fallback){
 const id=localStorage.getItem(key);
 return resolveTheme(id)||resolveTheme(fallback)||THEMES[0];
}
function themePicker(container,key,fallback,onChange,vi=false){
 const section=document.createElement('section');
 section.className='personal-themes';
 const title=document.createElement('h2');
 title.textContent=vi?'Giao diện trên thiết bị này':'Оформление на этом устройстве';
 section.append(title);
 const group=document.createElement('div');
 group.className='theme-choices';
 const sync=()=>group.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.value===(themeId(localStorage.getItem(key))||'')));
 for(const t of [...THEMES,{id:'',name:vi?'Mặc định':'По умолчанию'}]){
  const button=document.createElement('button');
  button.type='button';button.value=t.id;
  button.textContent=vi?(t.vi||t.name):t.name;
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
