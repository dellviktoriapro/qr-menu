/* Native preparation build. Never report a print/push success without transport. */
(()=>{
 'use strict';
 window.restaurantNative={version:'0.1.0',printing:false,push:false};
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
 // This is a test build only: receipt issuance must not masquerade as printing.
 window.print=()=>{window.alert('Принтер ещё не подключён. Чек не напечатан.');};
})();
