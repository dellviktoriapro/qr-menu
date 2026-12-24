// Generated from the original ops/tpl.html. Do not edit generated UI.
window.staffFlow=(()=>{const SUNSEA_LAYOUT={"source":"photo_5406799248377978753_y.jpg","width":600,"height":900,"groups":[{"id":"banquet","tables":[10,11,12],"capacity":30,"sourceCapacity":"10–30","needsConfirmation":false}],"tables":[{"id":15,"min":4,"max":10,"x":62,"y":115,"w":165,"h":66},{"id":14,"min":4,"max":10,"x":368,"y":115,"w":165,"h":66},{"id":6,"min":4,"max":4,"x":62,"y":245,"w":90,"h":72},{"id":7,"min":2,"max":2,"x":202,"y":245,"w":62,"h":72},{"id":4,"min":4,"max":4,"x":62,"y":363,"w":90,"h":72},{"id":5,"min":4,"max":4,"x":190,"y":363,"w":86,"h":72},{"id":23,"min":4,"max":4,"x":62,"y":481,"w":90,"h":72},{"id":8,"min":2,"max":2,"x":202,"y":481,"w":62,"h":72},{"id":1,"min":10,"max":15,"x":374,"y":242,"w":158,"h":106,"kind":"booth"},{"id":2,"min":10,"max":15,"x":374,"y":403,"w":158,"h":106,"kind":"booth"},{"id":3,"min":10,"max":15,"x":374,"y":564,"w":158,"h":106,"kind":"booth"},{"id":10,"min":10,"max":10,"x":68,"y":619,"w":168,"h":44,"group":"banquet"},{"id":11,"min":10,"max":10,"x":68,"y":680,"w":168,"h":44,"group":"banquet"},{"id":12,"min":10,"max":10,"x":68,"y":741,"w":168,"h":44,"group":"banquet"},{"id":18,"min":4,"max":6,"x":55,"y":825,"w":119,"h":57},{"id":19,"min":4,"max":4,"x":246,"y":825,"w":90,"h":57},{"id":22,"min":4,"max":4,"x":409,"y":787,"w":90,"h":70}]};const CATALOG_CATEGORIES={"breakfast":{"ru":"Завтраки","vi":"Điểm tâm"},"waffles":{"ru":"Вафли и блинчики","vi":"Bánh tổ ong & bánh kẹp"},"muesli":{"ru":"Боулы с мюсли","vi":"Ngũ cốc"},"starters":{"ru":"Закуски и морепродукты","vi":"Món ăn nhẹ"},"salads":{"ru":"Брускетты и салаты","vi":"Bánh mì phủ & xà lách"},"burgers":{"ru":"Сэндвичи, бургеры и фиш-энд-чипс","vi":"Sandwich, burger và món chiên"},"pasta":{"ru":"Домашняя паста","vi":"Mì Ý tươi làm tại nhà"},"panseared":{"ru":"С гриля и сковороды","vi":"Các món áp chảo"},"soups":{"ru":"Вьетнамские супы, салаты и овощи","vi":"Các món canh, gỏi, rau"},"vietnam":{"ru":"Вьетнамские блюда с рисом","vi":"Cơm Việt Nam"},"rice":{"ru":"Жареный рис и лапша","vi":"Cơm chiên, mì xào"},"lunch":{"ru":"Ланч на горячей сковороде","vi":"Bữa ăn trưa nóng hổi"},"veg":{"ru":"Вегетарианское","vi":"Món chay"},"desserts":{"ru":"Десерты","vi":"Các món tráng miệng"},"coffee":{"ru":"Горячий кофе, чай, шоколад","vi":"Món uống nóng"},"cold":{"ru":"Холодный кофе и чай","vi":"Món uống lạnh"},"juices":{"ru":"Свежевыжатые соки","vi":"Nước ép trái cây"},"healthy":{"ru":"Полезные соки и бленды","vi":"Nước ép & sinh tố healthy"},"smoothies":{"ru":"Смузи и йогуртовые шейки","vi":"Sinh tố & da ua lắc"},"frappe":{"ru":"Фраппе и фруктовый лёд","vi":"Đá xay"},"cocktails":{"ru":"Коктейли","vi":"Cocktail"},"beer":{"ru":"Пиво и напитки","vi":"Bia, nước ngọt"},"wine":{"ru":"Вино","vi":"Rượu vang"},"ss_chef":{"ru":"Специальные блюда от шефа","vi":"Món đặc biệt của bếp trưởng"},"ss_pies":{"ru":"Наши фирменные пироги","vi":"Bánh pie đặc trưng"},"ss_pizza":{"ru":"Пицца","vi":"Bánh pizza"},"ss_salads":{"ru":"Салаты","vi":"Gỏi & sa lát"},"ss_tuna":{"ru":"Тунец и марлин","vi":"Cá ngừ & cá cờ"},"ss_rolls":{"ru":"Роллы и фо","vi":"Nem, cuốn & phở"},"ss_soups":{"ru":"Супы и карри","vi":"Súp & cà ri"},"ss_noodles":{"ru":"Лапша и пад тай","vi":"Phở xào, bún & pad thai"},"ss_rice":{"ru":"Жареный рис","vi":"Cơm chiên"},"ss_shrimp":{"ru":"Креветки","vi":"Tôm"},"ss_squid":{"ru":"Кальмары","vi":"Mực"},"ss_oysters":{"ru":"Устрицы и мидии","vi":"Hàu & vẹm"},"ss_chicken":{"ru":"Курица","vi":"Gà"},"ss_meat":{"ru":"Мясо, гриль и бургеры","vi":"Thịt, nướng & burger"},"ss_pasta":{"ru":"Паста и ризотто","vi":"Mì Ý & risotto"},"ss_veg":{"ru":"Овощи","vi":"Rau củ xào"},"ss_sides":{"ru":"Картофель, гарниры и хлеб","vi":"Khoai tây, món phụ & bánh mì"},"ss_coffee":{"ru":"Кофе и не только","vi":"Cà phê & thức uống"},"ss_juice":{"ru":"Свежие соки","vi":"Nước ép tươi"},"ss_tea":{"ru":"Фруктовый чай","vi":"Trà trái cây"},"ss_smoothie":{"ru":"Смузи","vi":"Sinh tố"},"ss_yogurt":{"ru":"Йогуртовые шейки","vi":"Sữa chua lắc"},"ss_beer":{"ru":"Пиво","vi":"Bia"},"ss_soft":{"ru":"Безалкогольные напитки","vi":"Nước ngọt"},"ss_souvenir":{"ru":"Сувенирный алкоголь из Вьетнама","vi":"Rượu lưu niệm Việt Nam"}};const preferences=new Map();let overlay=null;
function renderFlow(el,options){
function contactAction(o){
 if(!o.bill||ST.bills[o.bill]?.closed||!o.comment?.startsWith('ОНЛАЙН ЗАКАЗ')||
    !(['owner','manager'].includes(snapshot.me.role)||(snapshot.me.role==='waiter'&&o.waiter===snapshot.me.id))) return '';
 return `<button type="button" class="btn ghost sm" data-contact="${esc(o.id)}">${ST.lang==='ru'?'Связаться с гостем':'Liên hệ khách'}</button>`;
}
const {snapshot,cafe}=options,mapped=staffServerState.mapSnapshot(snapshot),M=mapped.menu;let ST=mapped.state;const pref=preferences.get(cafe.id+':'+ST.me)||{};Object.assign(ST,pref);if(options.lang)ST.lang=options.lang;ST.role=options.screen==='prep'?'kitchen':'waiter';ST.split=options.screen==='workbench';ST.ktab=ST.ktab==='stop'?'all':ST.ktab||'all';ST.shift[ST.me]=snapshot.shifts?.[ST.me]||false;
if(snapshot.me.role!=='waiter')ST.mineOnly=false;
if(!['new','all','tables','closed'].includes(ST.wtab))ST.wtab='new';
let accept,toKitchen,kReady,kItem,served,closeBill;
const stopMenu=snapshot.menu.filter(i=>['owner','manager','waiter'].includes(snapshot.me.role)||i.station===snapshot.me.role),CMENU=[['menu','Thực đơn','Меню',stopMenu.map(i=>[i.names?.vi||i.names?.ru||'',i.names?.ru||i.names?.vi||''])]];
const MENU=Object.values(M).filter(m=>m.active&&m.p!==null&&!snapshot.menu.find(i=>i.id===m.id)?.stopped),PH={},NEW_LATE_MS=45000,READY_ESC_MS=30000,REORDER_MS=40000;
const WAITERS=()=>ST.staff.filter(x=>x.status==='active'&&(['owner','manager','waiter'].includes(x.role)||x.id===ST.me));
if(!overlay){overlay=document.createElement('div');overlay.className='original-flow flow-overlay';overlay.innerHTML='<section id="flow-sheet" class="sheet" hidden><div class="sheetin" id="flow-sheetIn"></div></section><div id="flow-toasts"></div>';document.body.append(overlay)}
const $=id=>overlay.querySelector('#flow-'+id)||overlay.querySelector('#'+id)||el.querySelector('#'+id);
overlay.querySelector('#flow-sheet').onclick=e=>{if(e.target===e.currentTarget&&!$('sheetIn').querySelector('#issue-bill-ok:disabled'))closeEditor()};
const save=()=>preferences.set(cafe.id+':'+ST.me,Object.fromEntries(['lang','wtab','ktab','mineOnly','tview','closedView','closedDate','closedStart','closedEnd','stopQ'].map(k=>[k,ST[k]]))),render=()=>{save();options.onRender()},toast=(msg,sub)=>options.onNotice(msg+(sub?' · '+sub:''));
const mutate=()=>{throw Error('LOCAL_BUSINESS_MUTATION_FORBIDDEN')},staffBy=id=>ST.staff.find(x=>x.id===id),readyTargets=o=>['owner','manager'].includes(snapshot.me.role)?[ST.me]:[o.waiter],showsForMe=()=>true;
const WISH=[
 {k:"noice",vi:"Không đá",ru:"Без льда",en:"No ice"},{k:"nosugar",vi:"Không đường",ru:"Без сахара",en:"No sugar"},
 {k:"nospicy",vi:"Không cay",ru:"Не остро",en:"Not spicy"},{k:"nocil",vi:"Không rau mùi",ru:"Без кинзы",en:"No coriander"},
 {k:"together",vi:"Ra món cùng lúc",ru:"Подать всё вместе",en:"Serve together"},{k:"kid",vi:"Có trẻ em",ru:"С ребёнком",en:"With a child"}];
const LANGNAME={en:"English",ru:"Русский",vi:"Tiếng Việt",ko:"한국어",zh:"中文"};

/* staff UI strings */
const S={
 vi:{billReq:"Khách gọi thanh toán",billReqS:"Khách muốn thanh toán",pay_cash:"Tiền mặt",pay_card:"Thẻ",pay_qr:"Chuyển khoản QR",openBill:"Mở hóa đơn",sim3:"+ Bàn gọi thanh toán",join:"Nhân viên mới",oStats:"Thống kê",oStaff:"Nhân viên",newReq:"Yêu cầu mới",r_waiter:"Phục vụ",r_kitchen:"Bếp / bar",r_manager:"Quản lý",r_owner:"Chủ quán",qrTitle:"Mã QR kết nối nhân viên",qrHint:"Nhân viên quét mã này để gửi yêu cầu. Mã cũ ngừng hoạt động khi tạo mã mới.",reissue:"Tạo mã mới",reqs:"Yêu cầu chờ duyệt",noReqs:"Không có yêu cầu mới",approveB:"Duyệt",rejectB:"Từ chối",team:"Nhân viên",phone:"Điện thoại",role:"Vai trò",status:"Trạng thái",stBlocked:"Đã khóa",stActive:"Hoạt động",blockB:"Khóa",unblockB:"Mở khóa",deleteB:"Xóa",deleteSure:"Xác nhận xóa?",thisPhone:"máy này",journal:"Nhật ký",noLog:"Chưa có thao tác",blockedMsg:"Tài khoản {w} đã bị chủ quán khóa. Chọn nhân viên khác.",lg_req:"{w} gửi yêu cầu kết nối",lg_ok:"Đã duyệt {w} · {x}",lg_no:"Đã từ chối {w}",lg_block:"Đã khóa {w}",lg_unblock:"Đã mở khóa {w}",lg_del:"Đã xóa {w}",lg_role:"Đổi vai trò {w} → {x}",lg_code:"Tạo mã QR mới {x}",jTitle:"Kết nối với quán",jScanned:"Bạn đã quét mã QR của quán. Nhập thông tin để gửi yêu cầu cho chủ quán.",jName:"Họ tên",jSend:"Gửi yêu cầu",jNote:"Chủ quán sẽ kiểm tra và duyệt. Sau đó máy này tự đăng nhập.",jWait:"Đang chờ chủ quán duyệt",jCancel:"Hủy yêu cầu",jOk:"Đã được duyệt",jOpen:"Mở màn hình làm việc",jBlocked:"Truy cập đã bị khóa",jRejected:"Yêu cầu bị từ chối",jAgain:"Gửi lại",jErr:"Nhập họ tên và số điện thoại",jDemo:"Demo: đây là màn hình trên điện thoại của nhân viên mới.",yourTable:"Bàn của bạn",toAll:"Chuyển cho tất cả",waitFor:"Chờ {w} nhận",reEscT:"{w} chưa nhận, chuyển cho tất cả",tTables:"Bàn",bill:"Hóa đơn",billT:"Hóa đơn bàn",billTotal:"Tổng bàn",addMore:"Gọi thêm",rounds:"lượt",closeBill:"Thanh toán · đóng bàn",closeSure:"Xác nhận đóng bàn?",closed:"Đã đóng bàn",unserved:"Chưa mang ra",noBills:"Không có bàn đang mở",oBills:"Hóa đơn",oOpen:"Bàn đang mở",dark:"Tối",light:"Sáng",sub:"Demo vận hành · menu QR",guest:"Khách",waiter:"Phục vụ",kitchen:"Bếp",owner:"Chủ quán",split:"Xem cùng lúc",single:"Một màn hình",
  soundOn:"Âm thanh: bật",soundOff:"Âm thanh: tắt",demo:"Demo:",sim:"+ Bàn mới gọi món (QR)",sim2:"+ Bàn gọi thêm (QR)",reset:"Làm lại",hint:"Dữ liệu chỉ lưu trên trình duyệt này. Mở thêm tab để thử nhiều vai trò.",
  me:"Tôi là",onShift:"Đang trong ca",offShift:"Ngoài ca",startShift:"Vào ca",endShift:"Kết ca",offNote:"Bạn đang ngoài ca: không nhận thông báo đơn mới.",
  tNew:"Đơn mới",tMine:"Của tôi",tReady:"Sẵn sàng",tAll:"Tất cả",tDone:"Đã mang ra",accept:"Nhận đơn",edit:"Sửa đơn",toKitchen:"Chuyển bếp",served:"Đã mang ra",more:"Gọi thêm",
  table:"Bàn",min:"ph",sec:"giây",ago:"trước",sNew:"Mới",sAccepted:"Đã nhận",sCooking:"Đang nấu",sReady:"Sẵn sàng",sServed:"Đã phục vụ",late:"Chưa ai nhận",
  by:"Phục vụ",guestLang:"Khách nói",none:"Không có đơn",readyAlert:"Món đã xong, mang ra bàn",readyAll:"Không ai mang ra: báo cho tất cả",newAlert:"Đơn mới",
  editT:"Đơn bàn",addItem:"Thêm món",comment:"Ghi chú cho bếp",commentPh:"Ví dụ: khách dị ứng đậu phộng, làm món chay trước…",notePh:"Ghi chú món (ít cay, không hành…)",
  wishes:"Yêu cầu của khách",save:"Lưu",saveSend:"Lưu và chuyển bếp",cancel:"Đóng",remove:"Xóa",total:"Tổng",manual:"+ Ghi đơn tại bàn",manualT:"Đơn mới tại bàn",pickTable:"Bàn số",create:"Tạo đơn",
  kAll:"Tất cả",kKitchen:"Bếp",kBar:"Quầy bar",kTitle:"Màn hình bếp",kDone:"Xong · báo phục vụ",kNone:"Bếp đang trống",kTap:"Chạm vào món để đánh dấu đã làm xong",kReady:"Chờ mang ra",kNew:"Đơn mới vào bếp",
  bar:"bar",kit:"bếp",
  oToday:"Hôm nay",oRev:"Doanh thu",oOrders:"Đơn",oAvg:"Trung bình / đơn",oAccept:"Nhận đơn",oCook:"Bếp làm",oWaiters:"Nhân viên",oName:"Tên",oShift:"Ca",oOrd:"Đơn",oRevS:"Doanh thu",oAvgS:"TB/đơn",oAcc:"TB nhận",oLate:"Trễ",
  oTop:"Món bán chạy",oLang:"Khách theo ngôn ngữ",oHours:"Doanh thu theo giờ",oSettings:"Cài đặt thông báo",oSeed:"Dữ liệu mẫu cho demo + các đơn bạn tạo.",
  nTaker:"Chỉ người nhận đơn",nAll:"Tất cả nhân viên trong ca",nEsc:"Người nhận đơn, sau 30 giây chưa mang ra thì báo tất cả",nTakerD:"Ít thông báo nhất.",nAllD:"Nhanh nhất, nhưng mọi người đều bị làm phiền.",nEscD:"Khuyên dùng.",
  oLive:"Đang hoạt động",oNow:"Đơn đang mở",yes:"có",no:"không"},
 ru:{billReq:"Просит счёт",billReqS:"Гость просит рассчитать",pay_cash:"Наличные",pay_card:"Карта",pay_qr:"Перевод по QR",openBill:"Открыть счёт",sim3:"+ Стол просит счёт",join:"Новый сотрудник",oStats:"Аналитика",oStaff:"Сотрудники",newReq:"Новая заявка",r_waiter:"Официант",r_kitchen:"Повар / бар",r_manager:"Управляющий",r_owner:"Владелец",qrTitle:"QR для подключения сотрудников",qrHint:"Сотрудник сканирует код и отправляет заявку. После перевыпуска старый код перестаёт работать.",reissue:"Перевыпустить код",reqs:"Заявки на доступ",noReqs:"Новых заявок нет",approveB:"Подтвердить",rejectB:"Отклонить",team:"Команда",phone:"Телефон",role:"Роль",status:"Статус",stBlocked:"Заблокирован",stActive:"Активен",blockB:"Заблокировать",unblockB:"Разблокировать",deleteB:"Удалить",deleteSure:"Точно удалить?",thisPhone:"этот телефон",journal:"Журнал действий",noLog:"Пока пусто",blockedMsg:"Доступ {w} заблокирован руководителем. Выберите другого сотрудника.",lg_req:"{w} отправил(а) заявку",lg_ok:"Подтверждён(а) {w} · {x}",lg_no:"Отклонена заявка {w}",lg_block:"Заблокирован(а) {w}",lg_unblock:"Разблокирован(а) {w}",lg_del:"Удалён(а) {w}",lg_role:"Роль {w} → {x}",lg_code:"Перевыпущен код {x}",jTitle:"Подключение к кафе",jScanned:"Вы отсканировали QR кафе. Заполните данные, заявка уйдёт руководителю.",jName:"Имя",jSend:"Отправить заявку",jNote:"Руководитель проверит и подтвердит. Дальше этот телефон входит сам.",jWait:"Ожидает подтверждения руководителя",jCancel:"Отменить заявку",jOk:"Доступ подтверждён",jOpen:"Открыть рабочий экран",jBlocked:"Доступ закрыт руководителем",jRejected:"Заявка отклонена",jAgain:"Подать заново",jErr:"Введите имя и телефон",jDemo:"Демо: так выглядит экран на телефоне нового сотрудника.",yourTable:"Ваш стол",toAll:"Передан всем",waitFor:"Ждёт {w}",reEscT:"{w} не принял — передано всем",tTables:"Столы",bill:"Счёт",billT:"Счёт, стол",billTotal:"Итого по столу",addMore:"Дозаказ",rounds:"заказ(а)",closeBill:"Оплачено · закрыть стол",closeSure:"Точно закрыть счёт?",closed:"Стол закрыт",unserved:"Ещё не вынесено",noBills:"Нет открытых столов",oBills:"Чеки",oOpen:"Открыто столов",dark:"Тёмная",light:"Светлая",sub:"Демо процесса · QR-меню",guest:"Гость",waiter:"Официант",kitchen:"Кухня",owner:"Владелец",split:"Все экраны",single:"Один экран",
  soundOn:"Звук: вкл",soundOff:"Звук: выкл",demo:"Демо:",sim:"+ Новый стол заказал по QR",sim2:"+ Стол дозаказал по QR",reset:"Сбросить",hint:"Данные хранятся только в этом браузере. Откройте ещё вкладку, чтобы играть разные роли.",
  me:"Я",onShift:"На смене",offShift:"Не на смене",startShift:"Начать смену",endShift:"Закончить смену",offNote:"Вы не на смене: уведомления о новых заказах не приходят.",
  tNew:"Новые",tMine:"Мои",tReady:"Готово",tAll:"Все",tDone:"Вынесено",accept:"Принять",edit:"Изменить",toKitchen:"Отдать в работу",served:"Вынес",more:"Дозаказ",
  table:"Стол",min:"мин",sec:"сек",ago:"назад",sNew:"Новый",sAccepted:"Принят",sCooking:"Готовится",sReady:"Готов",sServed:"Подан",late:"Никто не принял",
  by:"Официант",guestLang:"Язык гостя",none:"Заказов нет",readyAlert:"Заказ готов, несите к столу",readyAll:"Никто не забрал: сообщили всем",newAlert:"Новый заказ",
  editT:"Заказ, стол",addItem:"Добавить блюдо",comment:"Комментарий для кухни",commentPh:"Например: у гостя аллергия на арахис, сначала вегетарианское…",notePh:"Комментарий к блюду (менее остро, без лука…)",
  wishes:"Пожелания гостя",save:"Сохранить",saveSend:"Сохранить и отдать в работу",cancel:"Закрыть",remove:"Убрать",total:"Итого",manual:"+ Записать заказ устно",manualT:"Новый заказ у стола",pickTable:"Стол",create:"Создать",
  kAll:"Всё",kKitchen:"Кухня",kBar:"Бар",kTitle:"Экран кухни",kDone:"Готово · позвать официанта",kNone:"На кухне пусто",kTap:"Нажмите на блюдо, чтобы отметить его готовым",kReady:"Ждут официанта",kNew:"Новый заказ на кухне",
  bar:"бар",kit:"кухня",
  oToday:"Сегодня",oRev:"Выручка",oOrders:"Заказы",oAvg:"Средний чек",oAccept:"Принятие",oCook:"Готовка",oWaiters:"Официанты",oName:"Имя",oShift:"Смена",oOrd:"Заказы",oRevS:"Выручка",oAvgS:"Ср. чек",oAcc:"Ср. принятие",oLate:"Опоздания",
  oTop:"Топ блюд",oLang:"Гости по языкам",oHours:"Выручка по часам",oSettings:"Кому сообщать о готовом заказе",oSeed:"Примерные данные для демо + ваши заказы.",
  nTaker:"Только официанту, который принял",nAll:"Всем на смене",nEsc:"Сначала тому, кто принял; через 30 сек всем",nTakerD:"Меньше всего уведомлений.",nAllD:"Быстрее, но дёргает всех.",nEscD:"Рекомендуем.",
  oLive:"Сейчас",oNow:"Открытых заказов",yes:"да",no:"нет"}
};
Object.assign(S.vi,{cafeT:"Quán của bạn",cafeH:"Chủ quán đăng nhập vào quán của mình: mỗi quán chỉ thấy đơn, thực đơn, danh sách hết món, nhân viên và thống kê của mình. Trong demo có thể chuyển giữa các quán.",cafeNow:"Đang mở",cafeGo:"Đăng nhập vào quán này",fabT:"Ghi đơn",tPaid:"Đã thanh toán",tvMap:"Sơ đồ",tvList:"Danh sách",zHall:"Trong nhà",zTerr:"Sân hiên",hs_free:"trống",hs_new:"đơn mới",hs_cook:"đang làm",hs_ready:"xong, mang ra",hs_bill:"gọi thanh toán",hs_eat:"có khách",swHint:"Vuốt phải để thực hiện",kSentW:"Đã báo cho {w}: món đã xong",noToday:"Ở Việt Nam bây giờ là {h}, hôm nay chưa có đơn đã phục vụ.",pToday:"Hôm nay",pYest:"Hôm qua",p7:"7 ngày",p30:"30 ngày",p90:"90 ngày",pCustom:"Tùy chọn",pFrom:"Từ",pTo:"Đến",vsPrev:"so với kỳ trước",oByDay:"Doanh thu theo ngày",csv:"Tải CSV (Excel)",csvDate:"Ngày",histNote:"Demo: hôm nay là đơn thật trong trình duyệt này, các ngày trước là dữ liệu mẫu.",payHow:"Khách đã thanh toán bằng",pickPay:"Chọn cách khách đã thanh toán",oPay:"Hình thức thanh toán",pay_mix:"Kết hợp",payNone:"chưa ghi",billOpenP:"Chưa thanh toán",paidP:"Đã thanh toán",revT:"Đánh giá của khách",revH:"Sau khi thanh toán, khách thấy lời mời đánh giá và nút mở trang của quán. Dán đường dẫn trang quán trên Google Maps và Tripadvisor.",revG:"Google Maps",revTa:"Tripadvisor",revSave:"Lưu",revOk:"Đã lưu đường dẫn",revBad:"Đường dẫn phải bắt đầu bằng https://",revMiss:"Chưa có đường dẫn đánh giá",kStop:"Hết món",stopT:"Món đã hết",stopH:"Đánh dấu món đã hết: khách thấy “Hết món” trong thực đơn và không thể gọi. Khi có lại, bấm “Có lại”.",stopNone:"Tất cả món đều còn",stopOut:"Hết món",stopBack:"Có lại",stopQ:"Tìm món…",stopAll:"Tất cả món",stopOk:"Đã báo hết món",stopRet:"Món đã có lại",ckCommon:"chung",payQrT:"Mã QR nhận thanh toán",payQrH:"Khách quét mã này trong thực đơn để chuyển khoản vào tài khoản của bạn. Không cần kết nối ngân hàng hay máy POS.",payQrNo:"Chưa có mã QR",upQr:"Tải ảnh mã QR",repQr:"Thay ảnh",delQr:"Xóa",payQrMiss:"Chưa tải mã QR thanh toán: khách chưa thể chuyển khoản. Vào Nhân viên → Mã QR nhận thanh toán.",tipQr:"QR tiền tip",tipQrT:"Mã QR nhận tip của bạn",tipQrH:"Khách bàn bạn phục vụ có thể quét mã này để gửi tip trực tiếp vào tài khoản của bạn. Lấy mã QR trong ứng dụng ngân hàng.",tipMiss:"Bạn chưa tải mã QR nhận tip, khách không thể gửi tip qua QR.",jTip:"Mã QR nhận tip (từ ứng dụng ngân hàng)",jTipOpt:"Có thể thêm sau",check:"Hóa đơn",paidQr:"Khách báo đã chuyển khoản QR, hãy kiểm tra",allChecks:"tất cả",qrOk:"Đã lưu mã QR",imgErr:"Không đọc được ảnh"});
Object.assign(S.ru,{cafeT:"Ваше заведение",cafeH:"Владелец входит в своё заведение и видит только его: заказы, меню и стоп-лист, сотрудников, QR оплаты, отзывы и аналитику. В демо между заведениями можно переключаться.",cafeNow:"Сейчас открыто",cafeGo:"Войти в это заведение",fabT:"Устный заказ",tPaid:"Завершённые",tvMap:"Карта зала",tvList:"Список",zHall:"Зал",zTerr:"Терраса",hs_free:"свободен",hs_new:"новый заказ",hs_cook:"готовится",hs_ready:"готово, нести",hs_bill:"просит счёт",hs_eat:"занят",swHint:"Смахните вправо",kSentW:"Официант {w} получил уведомление: заказ готов",noToday:"Во Вьетнаме сейчас {h}, сегодня ещё нет вынесенных заказов.",pToday:"Сегодня",pYest:"Вчера",p7:"7 дней",p30:"30 дней",p90:"90 дней",pCustom:"Свой период",pFrom:"С",pTo:"по",vsPrev:"к прошлому периоду",oByDay:"Выручка по дням",csv:"Скачать для Excel",csvDate:"Дата",histNote:"Демо: сегодня — настоящие заказы в этом браузере, прошлые дни — примерные данные для показа.",payHow:"Как оплатили",pickPay:"Отметьте, как оплатили",oPay:"Способы оплаты",pay_mix:"Смешанная",payNone:"не отмечено",billOpenP:"Счёт открыт",paidP:"Оплачено",revT:"Отзывы гостей",revH:"После оплаты гость увидит просьбу оставить отзыв и кнопки, которые откроют страницу кафе. Вставьте ссылки на страницу кафе в Google Картах и Tripadvisor.",revG:"Google Карты",revTa:"Tripadvisor",revSave:"Сохранить",revOk:"Ссылки сохранены",revBad:"Ссылка должна начинаться с https://",revMiss:"Ссылки на отзывы не добавлены",kStop:"Стоп-лист",stopT:"Закончилось",stopH:"Отметьте, что закончилось: гость сразу видит «Закончилось» в меню и не может это заказать. Когда снова есть — «Вернуть».",stopNone:"Всё в наличии",stopOut:"Закончилось",stopBack:"Вернуть",stopQ:"Найти блюдо…",stopAll:"Всё меню",stopOk:"Снято из меню",stopRet:"Снова в меню",ckCommon:"общее",payQrT:"QR для оплаты гостями",payQrH:"Гость видит этот QR в меню и переводит деньги на ваш счёт или карту. Банк и касса не подключаются.",payQrNo:"QR не загружен",upQr:"Загрузить фото QR",repQr:"Заменить",delQr:"Удалить",payQrMiss:"Не загружен QR для оплаты: гости не смогут заплатить переводом. Сотрудники → QR для оплаты гостями.",tipQr:"QR для чаевых",tipQrT:"Ваш QR для чаевых",tipQrH:"Гости ваших столов смогут отсканировать его и перевести чаевые прямо вам. QR берётся в приложении вашего банка.",tipMiss:"Вы не загрузили QR для чаевых: гости не смогут оставить их переводом.",jTip:"QR для чаевых (из приложения банка)",jTipOpt:"Можно добавить позже",check:"Чек",paidQr:"Гость отметил перевод по QR — проверьте",allChecks:"все",qrOk:"QR сохранён",imgErr:"Не удалось прочитать фото"});
/* guest UI strings */
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const t=k=>S[ST.lang][k];
const vnd=v=>Math.round(v).toLocaleString("vi-VN")+" ₫";
const short=v=>v>=1e6?(v/1e6).toLocaleString("vi-VN",{maximumFractionDigits:1})+(ST&&ST.lang==="ru"?" млн":" tr"):Math.round(v/1000)+"k";
const tot=o=>o.items.reduce((s,i)=>s+M[i.mid].p*i.qty,0);
const nm=(mid,l)=>M[mid][l]||M[mid].vi;
const wname=id=>((ST&&ST.staff||[]).find(w=>w.id===id)||{name:"—"}).name;
function since(ts){const s=Math.max(0,Math.floor((Date.now()-ts)/1000));return s<60?s+" "+t("sec"):Math.floor(s/60)+" "+t("min")+" "+String(s%60).padStart(2,"0")}
function mmss(ts){const s=Math.max(0,Math.floor((Date.now()-ts)/1000));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")}
const live=()=>ST.orders.filter(o=>!o.seed&&(!o.bill||!ST.bills[o.bill]?.closed));
const stLabel=s=>({new:t("sNew"),accepted:t("sAccepted"),cooking:t("sCooking"),ready:t("sReady"),served:t("sServed")})[s];
function reqTxt(r){return t("pay_"+r.pay)+(r.check?" · "+t("check")+" "+r.check:"")+(r.paid?" · "+t("paidQr"):"")}
function openBill(table){return Object.values(ST.bills).find(b=>!b.closed&&b.table===table)}
function forMe(o){if(o.status!=="new"||!o.owner)return true;return o.owner===ST.me||!ST.shift[o.owner]||!!o.reEsc}
function billOrders(bid){return ST.orders.filter(o=>o.bill===bid)}
function billTotal(bid){return billOrders(bid).reduce((s,o)=>s+tot(o),0)}
function serveActions(o){return ""}
function pendingServe(o,scope){return stationReady(o,scope)&&!o.stationServedAt?.[scope]}
function stationItems(o,scope){return o.items.filter(i=>scope==="all"||(M[i.mid]?.st==="b"?"bar":"kitchen")===scope)}
function stationReady(o,scope){const items=stationItems(o,scope);return items.length>0&&items.every(i=>i.done)}
function syncPrep(o){const now=Date.now();o.stationReadyAt=o.stationReadyAt||{};for(const scope of ["bar","kitchen"]){if(stationReady(o,scope)){if(!o.stationReadyAt[scope])o.stationReadyAt[scope]=now}else delete o.stationReadyAt[scope]}if(stationReady(o,"all")){o.status="ready";o.readyAt=now}}
function prepSummary(o){if(!["cooking","ready"].includes(o.status))return "";return `<div class="prep-status">${["kitchen","bar"].filter(scope=>stationItems(o,scope).length).map(scope=>`<span class="pill ${o.stationServedAt?.[scope]?"st-served":stationReady(o,scope)?"st-ready":"st-cooking"}">${esc(t(scope==="bar"?"kBar":"kKitchen"))}: ${esc(t(o.stationServedAt?.[scope]?"served":stationReady(o,scope)?"sReady":"sCooking"))}</span>`).join("")}</div>`}
function readyBanner(o){const full=o.status==="ready",label=full?t("readyAlert"):["kitchen","bar"].filter(scope=>stationReady(o,scope)).map(scope=>t(scope==="bar"?"kBar":"kKitchen")+": "+t("sReady")).join(" · ");return `<div class="alert"><span>✓ ${esc(label)} · <b>${esc(t("table"))} ${esc(o.table)}</b> #${o.no}${o.waiter!==ST.me?` (${esc(wname(o.waiter))})`:""}</span><span class="sp"></span>${serveActions(o)}</div>`}
function orderLines(o,opts={}){const l=opts.lang||ST.lang;return `<ul class="lines">`+o.items.map(i=>`<li><span class="q">${i.qty}×</span><span class="n"><b>${esc(nm(i.mid,"vi"))}</b>${i.added?`<span class="badge-new">+</span>`:""}${ST.lang==="ru"?`<span class="tr">${esc(nm(i.mid,"ru"))}</span>`:o.lang!=="vi"?`<span class="tr">${esc(nm(i.mid,"en"))}</span>`:""}${i.note?`<span class="note">${esc(i.note)}</span>`:""}</span><span class="p">${vnd(M[i.mid].p*i.qty)}</span></li>`).join("")+`</ul>`+prepSummary(o)}
function wishHTML(o,l){return o.wishes&&o.wishes.length?`<div class="wish">${o.wishes.map(k=>{const w=WISH.find(x=>x.k===k);return w?`<span>${esc(w[l])}</span>`:""}).join("")}</div>`:""}
function stepsHTML(o){const idx={new:0,accepted:1,cooking:2,ready:3,served:4}[o.status];return `<div class="steps">${[0,1,2,3,4].map(i=>`<i class="${i<=idx?"on":""}"></i>`).join("")}</div>`}

/* --- guest --- */
function oCard(o,mode){const l=ST.lang;const mineO=o.waiter===ST.me||['owner','manager'].includes(snapshot.me.role);
  let actions="";
  const ownPill=o.status==="new"&&o.owner?(o.owner===ST.me?`<span class="pill own">${esc(t("yourTable"))}</span>`:o.reEsc?`<span class="pill st-late">${esc(t("toAll"))}</span>`:`<span class="pill">${esc(wname(o.owner))}</span>`):"";
  if(o.status==="new")actions=forMe(o)?`<button class="btn sm" type="button" data-a="accept" data-id="${o.id}" ${ST.shift[ST.me]?"":"disabled"}>${ST.lang==="ru"?"Принять":"Nhận đơn"}</button>`:`<span class="wait">${esc(t("waitFor").replace("{w}",wname(o.owner)))} · <span data-left="${o.createdAt+REORDER_MS}">0:40</span></span>`;
  else if(o.status==="accepted"&&mineO)actions=`<button class="btn ghost sm" type="button" data-a="edit" data-id="${o.id}">${esc(t("edit"))}</button><button class="btn sm" type="button" data-a="kitchen" data-id="${o.id}">${esc(t("toKitchen"))}</button>`;
  else if(["cooking","ready"].includes(o.status))actions="";
  /* served is not paid: the table's bill stays open for re-orders until the waiter takes the money and closes it */
  const bOpen=o.bill&&ST.bills[o.bill]&&!ST.bills[o.bill].closed;
  if(o.status==="served"&&bOpen)actions=`<button class="btn sm" type="button" data-a="bill" data-id="${o.bill}">${ST.lang==="ru"?"Выставить счёт":"Tính tiền"}</button>`;
  if(["accepted","cooking","ready"].includes(o.status)&&bOpen)actions=`<button class="btn sm bill-action" type="button" data-a="bill" data-id="${o.bill}">${ST.lang==="ru"?"Выставить счёт":"Tính tiền"}</button>`+actions;
  if(bOpen&&o.status!=="new")actions=`<button class="btn ghost sm" type="button" data-a="more" data-id="${o.id}">${ST.lang==="ru"?"Дозаказ":"Gọi thêm"}</button>`+actions;
  if(options.singleTapPrint && bOpen && o.status!=="new" && features.split!==false && billOrders(o.bill).reduce((n,a)=>n+a.items.reduce((k,i)=>k+i.qty,0),0)>1)actions+=`<button type="button" class="btn ghost sm" data-split-bill="${o.bill}">${ST.lang==="ru"?"Разделить счёт":"Tách hóa đơn"}</button>`;
  const lateAttr=o.status==="new"?`data-late="${o.createdAt}"`:"";
  const timeRef=(o.status==="new"?o.createdAt:o.status==="accepted"?o.acceptedAt:o.status==="cooking"?o.sentAt:o.status==="ready"?o.readyAt:o.servedAt)||o.createdAt;
  const bOpen2=o.bill&&ST.bills[o.bill]&&!ST.bills[o.bill].closed;const B=o.bill&&ST.bills[o.bill];
  const extra=[o.round>1?t("addMore")+" · "+o.round:"",o.check?t("check")+": "+o.check:""].filter(Boolean).join(" · ");
  const paid=o.status==="served"?(bOpen2?`<span class="pill st-late">${esc(t("billOpenP"))}</span>`:`<span class="pill st-ready">${esc(t("paidP"))}${B&&B.pay?" · "+esc(t("pay_"+B.pay)):""}</span>`):"";
  const live2=o.status!=="served";
  return `<article style="--tc:var(--t${(((+o.table||1)-1)%8+8)%8+1});--tc-ink:var(--t${(((+o.table||1)-1)%8+8)%8+1}-ink)" class="oc v2 s-${o.status}${o.comment?.startsWith("ОНЛАЙН ЗАКАЗ")?" is-online":""}${["bar","kitchen"].some(scope=>pendingServe(o,scope))?" has-ready":""}${forMe(o)?"":" other"}${o.status==="new"&&Date.now()-o.createdAt>NEW_LATE_MS?" late":""}" ${lateAttr}>
    <div class="side"><small>${String(o.table).startsWith("№")?"Online":esc(t("table"))}</small><b>${esc(o.table)}</b>${live2?`<em data-mmss="${timeRef}">${mmss(timeRef)}</em>`:`<em>✓</em>`}</div>
    <div class="main">
    <div class="st"><i></i><span class="sl">${o.status==="ready"&&ST.lang==="ru"?"Готово к подаче":esc(stLabel(o.status))}${extra?` <span class="ex">· ${esc(extra)}</span>`:""}</span>${ownPill}${o.status==="new"?`<span class="pill st-late latepill" ${Date.now()-o.createdAt>NEW_LATE_MS?"":"hidden"}>${esc(t("late"))}</span>`:""}${o.escalated&&o.status==="ready"?`<span class="pill st-late">${esc(t("tAll"))}</span>`:""}${paid}<span class="wn">${o.waiter?esc(wname(o.waiter)):""}</span></div>
    ${orderLines(o)}${wishHTML(o,l)}${contactAction(o)}${o.comment?`<div class="cmt">${esc(o.comment)}</div>`:""}
    <div class="of"><span class="tot"><small>${ST.lang==="vi"?"Tổng":"Итого"}</small>${vnd(tot(o))}</span>${actions}</div>
    <div class="more">${esc(LANGNAME[o.lang]||o.lang)} · #${o.no}${o.src==="waiter"?" · ✎":""}${o.bill&&bOpen2&&billOrders(o.bill).length>1?` · ${esc(t("billTotal"))}: <b>${vnd(billTotal(o.bill))}</b>`:""} · <span data-since="${timeRef}">${since(timeRef)}</span></div>
    </div></article>`}
function rWaiter(el){const meS=staffBy(ST.me);if(!meS||meS.status!=="active"){const alt=WAITERS()[0];if(alt&&(!meS||meS.status==="deleted")){ST.me=alt.id}else{el.innerHTML=`<div class="alert red"><span>${esc(t("blockedMsg").replace("{w}",meS?meS.name:""))}</span></div><div class="who"><label for="meSel" class="muted">${esc(t("me"))}</label><select id="meSel"><option></option>${WAITERS().map(w=>`<option value="${w.id}">${esc(w.name)}</option>`).join("")}</select></div>`;el.querySelector("#meSel").onchange=e=>{if(e.target.value){ST.me=e.target.value;save();render()}};return}}
  const on=ST.shift[ST.me];const L=live().filter(o=>!o.bill||!ST.bills[o.bill]?.closed);
  const myReady=L.filter(o=>(o.status==="ready"||(o.status==="cooking"&&["bar","kitchen"].some(scope=>pendingServe(o,scope))))&&readyTargets(o).includes(ST.me));
  const groups=[["new",ST.lang==="ru"?"Новые":"Mới",L.filter(o=>o.status==="new")],["cooking",ST.lang==="ru"?"Готовятся":"Đang làm",L.filter(o=>["accepted","cooking"].includes(o.status)&&!["bar","kitchen"].some(scope=>pendingServe(o,scope)))],["ready",ST.lang==="ru"?"Можно выносить":"Có thể phục vụ",L.filter(o=>["cooking","ready"].includes(o.status)&&["bar","kitchen"].some(scope=>pendingServe(o,scope)))]];
  const bills=Object.values(ST.bills).filter(b=>!b.closed);
  const tabs=[["new",ST.lang==="ru"?"Новые":"Mới",groups[0][2]],["all",ST.lang==="ru"?"В работе":"Đang xử lý",groups.slice(1).flatMap(g=>g[2]).concat(L.filter(o=>o.status==="served"))],["tables",t("tTables"),bills],["closed",ST.lang==="ru"?"Закрытые · 24 часа":"Đã đóng · 24 giờ",Object.values(ST.bills).filter(b=>b.closed&&!b.deletedAt&&b.closedAt>Date.now()-86400000&&billOrders(b.id).length).sort((a,b)=>b.closedAt-a.closedAt)]];
  const visibleTabs=tabs.filter(tab=>tab[0]!=="tables");const cur=tabs.find(x=>x[0]===(options.screen==="tables"?"tables":options.screen==="history"?"closed":ST.wtab))||visibleTabs[0];
  const cards=rows=>{const shown=ST.mineOnly?rows.filter(o=>o.waiter===ST.me||o.owner===ST.me):rows;return shown.length?`<div class="flow-grid">${shown.map(o=>`<div class="swp">${oCard(o)}</div>`).join("")}</div>`:`<div class="empty">${esc(t("none"))}</div>`};
  const tablesBody=()=>hallMap();
  el.innerHTML=`<div class="who"><label for="meSel" class="muted">${esc(t("me"))}</label><select id="meSel">${WAITERS().map(w=>`<option value="${w.id}" ${w.id===ST.me?"selected":""}>${esc(w.name)}${ST.shift[w.id]?" ●":""}</option>`).join("")}</select><button type="button" class="btn sm ${meS.tipQr?"ghost":"tipneed"}" id="tipQrBtn" title="${meS.tipQr?"":esc(t("tipMiss"))}">${esc(t("tipQr"))}${meS.tipQr?" ✓":""}</button><span class="sp"></span><button type="button" class="shift ${on?"on":"off"}" id="shiftBtn">${on?"● "+esc(t("onShift"))+" · "+esc(t("endShift")):esc(t("startShift"))}</button></div>

   ${on&&myReady.length?myReady.map(readyBanner).join(""):""}
   ${Object.values(ST.bills).filter(b=>!b.closed&&b.req).sort((a,b)=>a.req.at-b.req.at).map(b=>`<div class="reqbar"><b>${esc(t("table"))} ${esc(b.table)} · ${esc(t("billReq"))}</b><span>${esc(reqTxt(b.req))} · ${vnd(billTotal(b.id))}</span><button class="btn green sm" type="button" data-a="bill" data-id="${b.id}">${esc(t("openBill"))}</button></div>`).join("")}<div class="row"><div class="tabs">${visibleTabs.map(([k,lab,arr])=>`<button type="button" data-wt="${k}" class="${k===cur[0]?"on":""} ${["new","ready"].includes(k)&&arr.length?"needs-action":""}">${esc(lab)} <span class="${k==='ready'&&arr.length?'ready-badge':''}">${arr.length}</span></button>`).join("")}</div></div><button class="fab" type="button" id="manualBtn" ${on?"":"disabled"} aria-label="${esc(t("manual"))}" title="${esc(t("manual"))}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg><span>${esc(t("fabT"))}</span></button>
   <div class="waiter-secondary"><button type="button" id="mineFilter" aria-pressed="${!!ST.mineOnly}">${ST.lang==="ru"?"Только мои":"Của tôi"}${ST.mineOnly?" ✓":""}</button></div>
   ${cur[0]==="tables"?tablesBody():cur[0]==="closed"?closedPanel(cur[2]):cur[0]==="all"?cards(cur[2]):cards(cur[2])}`;
  el.querySelector("#mineFilter").onclick=()=>{ST.mineOnly=!ST.mineOnly;save();render()};
  el.querySelectorAll("[data-tv]").forEach(b=>b.onclick=()=>{ST.tview=b.dataset.tv;save();render()});
  el.querySelectorAll("[data-ht]").forEach(b=>b.onclick=()=>{const n=+b.dataset.ht,bl=openBill(n);if(bl)openBillSheet(bl.id);else if(ST.shift[ST.me])openEditor(null,{table:n,lang:"vi",no:null});else toast(t("offNote"),"","r")});

  el.querySelector("#meSel").onchange=e=>{ST.me=e.target.value;save();render()};
  el.querySelector("#tipQrBtn").onclick=openTipQr;
  el.querySelector("#shiftBtn").onclick=()=>mutate(()=>{ST.shift[ST.me]=!ST.shift[ST.me]});
  el.querySelectorAll("[data-wt]").forEach(b=>b.onclick=()=>{ST.wtab=b.dataset.wt;save();render()});
  el.querySelector("#manualBtn").onclick=()=>openEditor(null);
  bindActions(el);
}
function swipeCards(el){el.querySelectorAll(".swp").forEach(w=>{const c=w.querySelector(".oc");const btn=c.querySelector("[data-a=accept]")||(c.classList.contains("s-served")?c.querySelector(".of [data-a=bill]"):null);
  if(!btn||btn.disabled)return;w.dataset.lbl="✓ "+btn.textContent.trim();w.classList.add("can");let x0=null,y0=0,dx=0,lock=null;
  c.addEventListener("pointerdown",e=>{if(e.target.closest("button,select,input"))return;x0=e.clientX;y0=e.clientY;dx=0;lock=null});
  c.addEventListener("pointermove",e=>{if(x0===null)return;const mx=e.clientX-x0,my=e.clientY-y0;if(lock===null&&(Math.abs(mx)>8||Math.abs(my)>8))lock=Math.abs(mx)>Math.abs(my)?"x":"y";
    if(lock!=="x")return;dx=Math.max(0,mx);c.classList.add("drag");c.style.transform=`translateX(${dx}px)`;w.style.setProperty("--sw",Math.min(1,dx/110));try{c.setPointerCapture(e.pointerId)}catch(_){}});
  const end=()=>{if(x0===null)return;x0=null;c.classList.remove("drag");if(lock==="x"&&dx>110){c.style.transform="translateX(110%)";try{navigator.vibrate&&navigator.vibrate(12)}catch(_){}setTimeout(()=>btn.click(),180)}else{c.style.transform="";w.style.setProperty("--sw",0)}};
  c.addEventListener("pointerup",end);c.addEventListener("pointercancel",end)})}
function bindActions(el){el.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{const id=b.dataset.id,a=b.dataset.a;
  if(a==="accept"){accept(id)}
  else if(a==="edit")openEditor(id);
  else if(a==="kitchen")toKitchen(id);
  else if(a==="served")served(id,b.dataset.scope||"all");
  else if(a==="more")openEditor(null,ST.orders.find(o=>o.id===id))
  else if(a==="bill")openBillSheet(id)
  else if(a==="moreB"){const os=billOrders(id);openEditor(null,os[os.length-1])}})}
/* the room at a glance: every table, coloured by what needs doing there */
const HALL=[1,2,3,4,5,6,7,8],TERR=[9,10,11,12];
function tState(n){const b=openBill(n);if(!b)return ["free",null];const os=billOrders(b.id);
  if(b.req)return ["bill",b];if(os.some(o=>o.status==="ready"))return ["ready",b];if(os.some(o=>o.status==="new"))return ["new",b];
  if(os.some(o=>o.status==="accepted"||o.status==="cooking"))return ["cook",b];return ["eat",b]}
function hallMap(){const extra=Object.values(ST.bills).filter(b=>!b.closed&&b.table>12).map(b=>b.table);const terr=[...TERR,...new Set(extra)].sort((a,b)=>a-b);
  const cell=n=>{const [st,b]=tState(n);const sum=b?billTotal(b.id):0;const w=b?[...billOrders(b.id)].reverse().find(o=>o.waiter)?.waiter:"";
    return `<button type="button" class="ht ${st}${n%4===3||n%4===0?" sq":""}" data-ht="${n}" style="--tc:var(--t${((n-1)%8+8)%8+1});--tc-ink:var(--t${((n-1)%8+8)%8+1}-ink)" aria-label="${esc(t("table"))} ${n}: ${esc(t("hs_"+st))}"><b>${n}</b><small>${esc(t("hs_"+st))}</small>${b?`<em>${short(sum)}${w?" · "+esc(wname(w)):""}</em>`:""}</button>`};
  const cnt=k=>[...HALL,...terr].filter(n=>tState(n)[0]===k).length;
  return `<div class="hall"><div class="zone"><span class="zl">${esc(t("zHall"))}</span>${HALL.map(cell).join("")}</div><div class="zone ter"><span class="zl">${esc(t("zTerr"))}</span>${terr.map(cell).join("")}</div>
   <div class="hleg">${["new","cook","ready","bill","eat","free"].map(k=>`<span class="${k}"><i></i>${esc(t("hs_"+k))}${k!=="free"?` · ${cnt(k)}`:""}</span>`).join("")}</div></div>`}
function tCard(b){const os=billOrders(b.id);const sum=billTotal(b.id);const pend=os.filter(o=>o.status!=="served").length;
  return `<button type="button" style="--tc:var(--t${(((+b.table||1)-1)%8+8)%8+1});--tc-ink:var(--t${(((+b.table||1)-1)%8+8)%8+1}-ink)" class="tc${b.req?" req":""}" data-a="bill" data-id="${b.id}">${b.req?`<span class="breq">${esc(t("billReq"))} · ${esc(reqTxt(b.req))}</span>`:""}<span class="tn">${esc(t("table"))} ${esc(b.table)}</span><span class="dim">${os.length} ${esc(t("rounds"))} · ${esc(wname(os.find(o=>o.waiter)?.waiter))}</span><span class="tsum">${vnd(sum)}</span><span class="tst">${os.map(o=>`<i class="d-${o.status}" title="#${o.no}"></i>`).join("")}${pend?`<small>${esc(t("unserved"))}: ${pend}</small>`:""}</span></button>`}
function billLine(i){return `<li><span class="q">${i.qty}×</span><span class="n"><b>${esc(nm(i.mid,ST.lang))}</b>${ST.lang!=="vi"?`<span class="tr">${esc(nm(i.mid,"vi"))}</span>`:""}${i.note?`<span class="note">${esc(i.note)}</span>`:""}</span><span class="p">${vnd(M[i.mid].p*i.qty)}</span></li>`}
/* guests who asked for separate checks: one block per check name */
function billChecks(os){if(!os.some(o=>o.check))return "";const g=Object.create(null);os.forEach(o=>{const k=o.check||t("ckCommon");(g[k]=g[k]||[]).push(o)});
  return Object.entries(g).map(([k,a])=>`<div class="ckh"><b>${esc(t("check"))}: ${esc(k)}</b><span>${vnd(a.reduce((s,o)=>s+tot(o),0))}</span></div><ul class="lines bill">${aggItems(a).map(billLine).join("")}</ul>`).join("")}
function aggItems(os){const m={};os.forEach(o=>o.items.forEach(i=>{const k=i.mid+"|"+(i.note||"");m[k]=m[k]||{mid:i.mid,note:i.note,qty:0};m[k].qty+=i.qty}));return Object.values(m)}
function openBillSheet(bid){const b=ST.bills[bid];if(!b)return;const os=billOrders(bid);const items=aggItems(os);const sum=billTotal(bid);const pend=os.filter(o=>o.status!=="served").length;
  $("sheetIn").innerHTML=`<div class="row"><h2>${esc(t("billT"))} ${esc(b.table)}</h2><span class="sp"></span><button class="btn ghost sm" type="button" id="bX">${esc(t("cancel"))}</button></div>${(b.reqs||(b.req?[b.req]:[])).map(r=>`<div class="reqbar"><b>${esc(t("billReqS"))}</b><span>${esc(reqTxt(r))} · ${new Date(r.at).toLocaleTimeString("vi-VN",{timeZone:snapshot.cafe.timezone||"Asia/Ho_Chi_Minh",hour:"2-digit",minute:"2-digit"})}</span></div>`).join("")}
   <div class="rounds">${os.map(o=>`<span class="pill st-${o.status}">#${o.no} · ${new Date(o.createdAt).toLocaleTimeString("vi-VN",{timeZone:snapshot.cafe.timezone||"Asia/Ho_Chi_Minh",hour:"2-digit",minute:"2-digit"})} · ${o.status==="ready"&&ST.lang==="ru"?"Готово к подаче":esc(stLabel(o.status))}</span>`).join("")}</div>
   ${billChecks(os)}<ul class="lines bill" ${os.some(o=>o.check)?"hidden":""}>${items.map(i=>`<li><span class="q">${i.qty}×</span><span class="n"><b>${esc(nm(i.mid,ST.lang))}</b>${ST.lang!=="vi"?`<span class="tr">${esc(nm(i.mid,"vi"))}</span>`:""}${i.note?`<span class="note">${esc(i.note)}</span>`:""}</span><span class="p">${vnd(M[i.mid].p*i.qty)}</span></li>`).join("")}</ul>
   <div class="btot"><span>${esc(t("billTotal"))}</span><b>${vnd(sum)}</b></div>
   ${pend?`<div class="alert red"><span>${esc(t("unserved"))}: ${pend}</span></div>`:""}
   ${pmBox(os,b)}
   <div class="row"><button class="btn ghost" type="button" id="bMore">+ ${esc(t("addMore"))}</button><span class="sp"></span><button class="btn green" type="button" id="bClose">${esc(t("closeBill"))}</button></div>`;
  $("sheet").hidden=false;
  $("bX").onclick=closeEditor;
  $("bMore").onclick=()=>openEditor(null,os[os.length-1]);
  const PM=pmInit(os,b);
  $("sheetIn").querySelectorAll("[data-pm]").forEach(x=>x.onclick=()=>{PM[x.dataset.ck]=x.dataset.pm;$("sheetIn").querySelectorAll(`[data-pm][data-ck="${CSS.escape(x.dataset.ck)}"]`).forEach(y=>{y.classList.toggle("on",y===x);y.setAttribute("aria-pressed",y===x)});const bx=$("sheetIn").querySelector(".pmbox");if(bx&&!Object.values(PM).some(v=>!v))bx.classList.remove("need")});
  $("bClose").onclick=async e=>{const btn=e.currentTarget;if(Object.values(PM).some(v=>!v)){const bx=$("sheetIn").querySelector(".pmbox");bx.classList.remove("need");void bx.offsetWidth;bx.classList.add("need");bx.scrollIntoView({block:"center",behavior:"smooth"});toast(t("pickPay"),"","r");return}
    if(!window.confirm(t("closeSure")))return;if(!await closeBill(bid,{...PM}))return;closeEditor();
    const v=[...new Set(Object.values(PM))];toast(t("closed")+" · "+t("table")+" "+b.table,vnd(sum)+" · "+t("pay_"+(v.length===1?v[0]:"mix")),"g")}}
/* how the bill was paid: one row, or one row per guest check; preset from what the guest asked for */
const PAYS=["cash","card","qr"];
const PMI={cash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/></svg>',card:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>',qr:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM20 14v7M14 20h3"/></svg>'};
function billCks(os){return os.some(o=>o.check)?[...new Set(os.map(o=>o.check||t("ckCommon")))]:[""]}
function pmInit(os,b){const r=Object.create(null);const reqs=b.reqs||(b.req?[b.req]:[]);
  billCks(os).forEach(k=>{const q=reqs.find(x=>(x.check||"")===(k===t("ckCommon")?"":k))||(reqs.length===1&&!reqs[0].check?reqs[0]:null);r[k]=q?q.pay:""});return r}
function pmBox(os,b){const pm=pmInit(os,b),cks=billCks(os);
  return `<div class="pmbox"><b>${esc(t("payHow"))}</b>${cks.map(k=>`<div class="pmrow">${k?`<span class="pmn">${esc(t("check"))}: ${esc(k)} · ${vnd(os.filter(o=>(o.check||t("ckCommon"))===k).reduce((s,o)=>s+tot(o),0))}</span>`:""}${PAYS.map(p=>`<button type="button" class="pmb ${pm[k]===p?"on":""}" data-pm="${p}" data-ck="${esc(k)}" aria-pressed="${pm[k]===p}">${PMI[p]}<span>${esc(t("pay_"+p))}</span></button>`).join("")}</div>`).join("")}</div>`}

/* editor sheet */
function openTipQr(){const me=staffBy(ST.me);if(!me)return;
  $("sheetIn").innerHTML=`<div class="row"><h2>${esc(t("tipQrT"))} · ${esc(me.name)}</h2><span class="sp"></span><button class="btn ghost sm" type="button" id="tqX">${esc(t("cancel"))}</button></div>
   <div class="payqr">${me.tipQr?`<img class="qrimg" src="${me.tipQr}" alt="QR">`:`<div class="qrnone">${esc(t("payQrNo"))}</div>`}<div class="qrt"><p class="muted" style="margin:0">${esc(t("tipQrH"))}</p><div class="row"><label class="btn sm upl">${esc(me.tipQr?t("repQr"):t("upQr"))}<input type="file" accept="image/*" id="tqIn"></label>${me.tipQr?`<button class="btn ghost sm" type="button" id="tqDel">${esc(t("delQr"))}</button>`:""}</div></div></div>`;
  $("sheet").hidden=false;$("tqX").onclick=closeEditor;
  $("tqIn").onchange=e=>readQr(e.target.files[0],d=>{mutate(()=>{const x=staffBy(me.id);if(x)x.tipQr=d});toast(t("qrOk"),"","g");openTipQr()});
  {const d=$("tqDel");if(d)d.onclick=()=>{mutate(()=>{const x=staffBy(me.id);if(x)x.tipQr=""});openTipQr()}}}
let ED=null;
function openEditor(id,parent){
  if(id){const o=ST.orders.find(x=>x.id===id);ED={id,table:o.table,items:JSON.parse(JSON.stringify(o.items)),comment:o.comment||"",wishes:[...(o.wishes||[])],lang:o.lang}}
  else ED={id:null,table:parent?parent.table:1,items:[],comment:"",wishes:[],lang:parent?parent.lang:"vi",parent:parent?parent.no:null};
  drawEditor();$("sheet").hidden=false}
function drawEditor(){const l=ST.lang;const sum=ED.items.reduce((s,i)=>s+M[i.mid].p*i.qty,0);
  $("sheetIn").innerHTML=`<div class="row"><h2>${ED.id?esc(t("editT"))+" "+ED.table:ED.parent?esc(t("addMore"))+" · "+esc(t("table"))+" "+ED.table:esc(t("manualT"))}</h2><span class="sp"></span><button class="btn ghost sm" type="button" id="edX">${esc(t("cancel"))}</button></div>
   ${ED.id?"":`<div class="row"><label for="edTable" class="muted">${esc(t("pickTable"))}</label><input id="edTable" type="number" min="1" max="99" value="${ED.table}" style="width:90px;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:8px 10px"></div>`}
   <div class="ed">${ED.items.length?ED.items.map((i,k)=>`<div class="edl"><span class="nm">${esc(nm(i.mid,"vi"))}${ST.lang==="ru"?` <span class="dim">· ${esc(nm(i.mid,"ru"))}</span>`:""}</span><div class="qa"><button type="button" data-q="-" data-k="${k}" aria-label="−">−</button><b>${i.qty}</b><button type="button" data-q="+" data-k="${k}" aria-label="+">+</button></div><input type="text" data-note="${k}" value="${esc(i.note)}" placeholder="${esc(t("notePh"))}" aria-label="${esc(t("notePh"))}"></div>`).join(""):`<div class="empty">${esc(t("none"))}</div>`}</div>
   <details id="edPick" ${ED.open||!ED.items.length?"open":""}><summary class="muted" style="cursor:pointer;font-weight:600;padding:4px 0">+ ${esc(t("addItem"))}</summary><div class="picker" style="margin-top:8px">${MENU.map(m=>`<button type="button" data-add="${m.id}">${m.ph?`<img src="${PH[m.ph]}" alt="">`:""}<span>${esc(m.vi)}<br><span class="dim">${short(m.p)}</span></span></button>`).join("")}</div></details>
   <div><div class="muted" style="font-weight:600;margin-bottom:6px">${esc(t("wishes"))}</div><div class="wchips">${WISH.map(w=>`<button type="button" data-w="${w.k}" aria-pressed="${ED.wishes.includes(w.k)}">${esc(w[l])}</button>`).join("")}</div></div>
   <div><label for="edCm" class="muted" style="font-weight:600;display:block;margin-bottom:6px">${esc(t("comment"))}</label><textarea id="edCm" class="ta" placeholder="${esc(t("commentPh"))}">${esc(ED.comment)}</textarea></div>
   <div class="row"><b>${esc(t("total"))}: ${vnd(sum)}</b><span class="sp"></span><button class="btn ghost" type="button" id="edSave" ${ED.items.length?"":"disabled"}>${esc(t("save"))}</button><button class="btn" type="button" id="edSend" ${ED.items.length?"":"disabled"}>${esc(t("saveSend"))}</button></div>`;
  const S2=$("sheetIn");
  S2.querySelector("#edX").onclick=closeEditor;
  S2.querySelector("#edPick").ontoggle=e=>{ED.open=e.target.open};
  S2.querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>{syncED();const it=ED.items[+b.dataset.k];it.qty+=b.dataset.q==="+"?1:-1;if(it.qty<=0)ED.items.splice(+b.dataset.k,1);drawEditor()});
  S2.querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>{syncED();const ex=ED.items.find(i=>i.mid===b.dataset.add&&!i.note);if(ex)ex.qty++;else ED.items.push({mid:b.dataset.add,qty:1,note:"",done:false,added:!!ED.id});drawEditor()});
  S2.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{syncED();const k=b.dataset.w;ED.wishes=ED.wishes.includes(k)?ED.wishes.filter(x=>x!==k):[...ED.wishes,k];drawEditor()});
  S2.querySelector("#edSave").onclick=()=>commitED(false);
  S2.querySelector("#edSend").onclick=()=>commitED(true);
}
function syncED(){const S2=$("sheetIn");S2.querySelectorAll("[data-note]").forEach(i=>{const it=ED.items[+i.dataset.note];if(it)it.note=i.value.trim()});const c=S2.querySelector("#edCm");if(c)ED.comment=c.value.trim();const tb=S2.querySelector("#edTable");if(tb)ED.table=tb.value}
function commitED(send){syncED();if(!ED.items.length)return;
  mutate(()=>{let o;
    if(ED.id){o=ST.orders.find(x=>x.id===ED.id);o.items=ED.items;o.comment=ED.comment;o.wishes=ED.wishes}
    else{o=newOrder({table:ED.table,lang:ED.lang,items:ED.items,comment:ED.comment,wishes:ED.wishes,src:"waiter",status:"accepted"});o.waiter=ST.me;o.acceptedAt=Date.now();o.lateAccept=false}
    if(send&&o.status==="accepted"){o.status="cooking";o.sentAt=Date.now()}});
  save();closeEditor();render()}
function closeEditor(){$("sheet").hidden=true;ED=null}


/* --- kitchen --- */
function rKitchen(el){const f=ST.ktab==="stop"?"all":ST.ktab;const L=live();
  const filt=o=>(f==="all"||o.items.some(i=>M[i.mid].st===(f==="bar"?"b":"k")))&&!(f!=="all"&&o.stationServedAt?.[f]);
  const cooking=L.filter(o=>["cooking","ready"].includes(o.status)&&!stationReady(o,f)&&filt(o)).sort((a,b)=>a.sentAt-b.sentAt);
  const ready=L.filter(o=>["cooking","ready"].includes(o.status)&&stationReady(o,f)&&filt(o));
  const card=o=>{const its=o.items.map((i,k)=>[i,k]).filter(([i])=>f==="all"||M[i.mid].st===(f==="bar"?"b":"k"));
    const done=stationReady(o,f),at=f==="all"?o.readyAt:o.stationReadyAt?.[f]||o.readyAt;
    return `<article style="--tc:var(--t${(((+o.table||1)-1)%8+8)%8+1});--tc-ink:var(--t${(((+o.table||1)-1)%8+8)%8+1}-ink)" class="kc ${done?"ready":""}" ${!done?`data-slow="${o.sentAt}"`:""}>
    <div class="kh"><span class="tb">${esc(t("table"))} ${esc(o.table)}</span><span>#${o.no}</span><span class="tm" ${!done?`data-mmss="${o.sentAt}"`:""}>${!done?mmss(o.sentAt):"✓"}</span></div>
    <div class="kb">${its.map(([i,k])=>`<button type="button" class="ki ${i.done?"done":""}" data-ki="${o.id}" data-k="${k}" ${done?"disabled":""}><span class="q">${i.qty}×</span><span><b>${esc(nm(i.mid,"vi"))}</b>${f==="all"?`<span class="stn ${M[i.mid].st==="b"?"sb":"sk"}">${esc(M[i.mid].st==="b"?t("bar"):t("kit"))}</span>`:""}${i.added?` <span class="badge-new">+</span>`:""}${i.note?`<span class="note">⚠ ${esc(i.note)}</span>`:""}${ST.lang==="ru"?`<span class="sub">${esc(nm(i.mid,"ru"))}</span>`:""}</span></button>`).join("")}
    ${o.wishes&&o.wishes.length?`<div class="kw">⚠ ${o.wishes.map(k=>{const w=WISH.find(x=>x.k===k);return w?esc(w.vi)+(ST.lang==="ru"?" ("+esc(w.ru)+")":""):""}).join(" · ")}</div>`:""}
    ${o.comment?`<div class="kcm">${esc(o.comment)}</div>`:""}</div>
    ${f==="all"?prepSummary(o):""}<div class="kf"><span class="meta">${esc(wname(o.waiter))}</span><span class="sp"></span>${!done?(f==="all"?["kitchen","bar"]:[f]).filter(scope=>stationItems(o,scope).length&&!stationReady(o,scope)).map(scope=>`<button class="btn green sm" type="button" data-kr="${o.id}" data-station="${scope}">${esc(t(scope==="bar"?"kBar":"kKitchen"))} · ${esc(t("kDone"))}</button>`).join(""):`<span class="meta">${esc(t("kReady"))}${at?` · <span data-since="${at}">${since(at)}</span>`:""}</span>`}</div></article>`};
  const ns=Object.keys(ST.stop||{}).length;
  const ktabs=`<div class="row"><div class="tabs">${[["all",t("kAll")],["kitchen",t("kKitchen")],["bar",t("kBar")]].map(([k,lab])=>`<button type="button" data-kt="${k}" aria-label="${esc(lab)}" title="${esc(lab)}" class="${k===f?"on":""} ${["kitchen","bar"].includes(k)&&L.some(o=>["cooking","ready"].includes(o.status)&&stationItems(o,k).length&&(!stationReady(o,k)||pendingServe(o,k)))?"needs-action":""}"><span class="station-tab-label">${esc(lab)}</span>${k==="stop"&&ns?`<span class="stopcnt">${ns}</span>`:""}</button>`).join("")}</div><span class="sp"></span>${f==="stop"?"":`<span class="dim">${esc(t("kTap"))}</span>`}</div>`;
  if(f==="stop"){el.innerHTML=ktabs+`<div id="stopIn"></div>`;el.querySelectorAll("[data-kt]").forEach(b=>b.onclick=()=>{ST.ktab=b.dataset.kt;save();render()});rStop(el.querySelector("#stopIn"));return}
  el.innerHTML=ktabs+`
   ${cooking.length?`<div class="kgrid">${cooking.map(card).join("")}</div>`:`<div class="empty">${esc(t("kNone"))}</div>`}
   ${ready.length?`<h3 class="muted">${esc(t("kReady"))} · ${ready.length}</h3><div class="kgrid">${ready.map(card).join("")}</div>`:""}`;
  el.querySelectorAll("[data-kt]").forEach(b=>b.onclick=()=>{ST.ktab=b.dataset.kt;save();render()});
  el.querySelectorAll("[data-ki]").forEach(b=>b.onclick=()=>kItem(b.dataset.ki,+b.dataset.k));
  el.querySelectorAll("[data-kr]").forEach(b=>b.onclick=()=>kReady(b.dataset.kr,b.dataset.station));
}
let stopQ=ST.stopQ||"";
const coName=(d,l)=>l==="ru"?d[1]:d[0];
function setStop(k,on){mutate(()=>{ST.stop=ST.stop||{};if(on)ST.stop[k]={at:Date.now(),by:ST.role};else delete ST.stop[k]});toast(on?t("stopOk"):t("stopRet"),coDish(k),on?"r":"g")}
function coDish(k){const [sid,i]=k.split("|");const s=CMENU.find(x=>x[0]===sid);const d=s&&s[3][+i];return d?coName(d,ST.lang):k}
function rStop(el){const stop=ST.stop||{};const ks=Object.keys(stop).sort((a,b)=>stop[b].at-stop[a].at);const l=ST.lang;
  const row=(k,d,out)=>`<li class="${out?"out":""}" data-q="${esc((d[0]+" "+d[1]).toLowerCase())}"><div class="n"><b>${esc(coName(d,l))}</b>${l==="ru"?`<span>${esc(d[0])}</span>`:""}</div><button class="btn sm availability-toggle ${out?"":"outb"}" type="button" role="switch" aria-checked="${!out}" aria-label="${esc((l==="ru"?"Доступность: ":"Tình trạng: ")+coName(d,l))}" data-stop="${k}" data-on="${out?0:1}"><span aria-hidden="true"></span><b>${esc(out?(l==="ru"?"Выключено":"Đã tắt"):(l==="ru"?"Доступно":"Có món"))}</b></button></li>`;
  el.innerHTML=`<div class="card"><h3>${esc(t("stopT"))} · ${ks.length}</h3><p class="muted" style="margin:0">${esc(t("stopH"))}</p>${ks.length?`<ul class="stopl">${ks.map(k=>{const [sid,i]=k.split("|");const s=CMENU.find(x=>x[0]===sid);const d=s&&s[3][+i];return d?row(k,d,true):""}).join("")}</ul>`:`<div class="empty" style="padding:14px">${esc(t("stopNone"))}</div>`}</div>
   <div class="card"><h3>${esc(t("stopAll"))}</h3><input class="stopin" id="stopQ" type="search" placeholder="${esc(t("stopQ"))}" value="${esc(stopQ)}"><ul class="stopl" id="stopAll">${CMENU.map(s=>`<h4 data-sec="${s[0]}">${esc(l==="ru"?s[2]:s[1])}</h4>`+s[3].map((d,i)=>row(s[0]+"|"+i,d,!!stop[s[0]+"|"+i])).join("")).join("")}</ul></div>`;
  const flt=()=>{const q=stopQ.trim().toLowerCase();const all=el.querySelector("#stopAll");let shown={};
    all.querySelectorAll("li").forEach(li=>{const v=!q||li.dataset.q.includes(q);li.hidden=!v;if(v)shown[li.querySelector("[data-stop]").dataset.stop.split("|")[0]]=1});
    all.querySelectorAll("h4").forEach(h=>h.hidden=!shown[h.dataset.sec])};
  const qi=el.querySelector("#stopQ");qi.oninput=()=>{stopQ=qi.value;ST.stopQ=stopQ;save();flt()};flt();
  el.querySelectorAll("[data-stop]").forEach(b=>b.onclick=()=>setStop(b.dataset.stop,b.dataset.on==="1"))}
WISH.push({k:'drinksfirst',ru:'Сначала напитки',vi:'Đồ uống trước',en:'Drinks first'});WISH.push({k:'spicy',ru:'Остро',vi:'Cay',en:'Spicy'});
// Sun&Sea uses direct waiter service; other venues retain kitchen readiness.
const features=snapshot.features||{};
// Operational cards separate each station's items and readiness.
orderLines=(o,opts={})=>`<div class="order-stations">${["kitchen","bar"].map(scope=>{
 const items=stationItems(o,scope);if(!items.length)return "";
 const state=o.status==="served"||o.stationServedAt?.[scope]?"served":stationReady(o,scope)?"ready":["new","accepted"].includes(o.status)?"waiting":"cooking";
 const label=ST.lang==="ru"?{served:"Вынесено",ready:"Готово к подаче",waiting:"Ожидает передачи",cooking:"Готовится"}[state]:{served:"Đã phục vụ",ready:"Có thể phục vụ",waiting:"Chờ chuyển",cooking:"Đang chuẩn bị"}[state];
 const name=t(scope==="bar"?"kBar":"kKitchen");
 const status=features.kitchen===false?(ST.lang==="ru"?"В работе":"Đang xử lý"):label;
 const heading=`<strong>${esc(name)}</strong><span class="order-station-state">${esc(status)}</span>`;
 const key=o.id+":"+scope, saved=snapshot.floorMarks?.[key];
 const checked=!!saved&&Object.keys(saved).length===items.length&&items.every(i=>saved[i.id]===i.qty);
 const enabled=features.service_confirmation&&snapshot.floorMarks&&options.screen==="orders"&&["cooking","ready"].includes(o.status);
 const mark=ST.lang==="ru"?"Вынесено":"Đã phục vụ";
 const control=`<button type="button" class="order-station-head floor-toggle" data-ticket="${esc(o.id)}" data-area="${scope}" aria-pressed="${checked}" aria-label="${esc(name+' · '+mark)}">${heading}<span class="floor-check">${checked?"✓":"○"} ${mark}</span></button>`;
 return `<section class="order-station is-${state}">${enabled?control:`<div class="order-station-head">${heading}</div>`}<ul class="lines">${items.map(i=>`<li><span class="q">${i.qty}×</span><span class="n"><b>${esc(nm(i.mid,"vi"))}</b>${i.added?`<span class="badge-new">+</span>`:""}${ST.lang==="ru"?`<span class="tr">${esc(nm(i.mid,"ru"))}</span>`:o.lang!=="vi"?`<span class="tr">${esc(nm(i.mid,"en"))}</span>`:""}${i.note?`<span class="note">${esc(i.note)}</span>`:""}${i.done&&state==="cooking"?`<span class="item-ready">${ST.lang==="ru"?"Готово":"Đã xong"}</span>`:""}</span><span class="p">${vnd(M[i.mid].p*i.qty)}</span></li>`).join("")}</ul></section>`;
 }).join("")}</div>`;
// Authoritative commands replace all business mutations; preferences remain local.
setStop=(key,on)=>{const item=stopMenu[Number(key.split('|')[1])];if(item)return options.onCommand('stop',{item_id:item.id,stopped:on})};
const originalStop=rStop;rStop=host=>{const prior=ST.stop;ST.stop=Object.fromEntries(stopMenu.map((i,n)=>[i,n]).filter(([i])=>i.stopped).map(([i,n])=>['menu|'+n,{at:0}]));originalStop(host);if(snapshot.me.role==='waiter'){host.querySelectorAll('[data-stop]').forEach(b=>b.disabled=true);const text=host.querySelector('p');if(text)text.textContent=ST.lang==='ru'?'Доступность меняет кухня, бар или управляющий.':'Bếp, bar hoặc quản lý cập nhật tình trạng món.'}ST.stop=prior};
const command=async(a,b)=>options.onCommand(a,b);
 // Closed bills are a dated list; reviewing is no longer required.
 const closedPanel=bills=>{
  const owner=snapshot.me.can_review_bills===true,history=owner&&options.screen==='history',h=options.history;
  const dateField=staffDateRange.markup(ST.closedStart||ST.closedDate||'',ST.closedEnd||ST.closedDate||'',ST.lang);
  if(history){const rows=(h?.bills||[]).map(b=>ST.bills[b.id]).filter(Boolean);return `<h2 class="history-title">${ST.lang==='ru'?'История счетов':'Lịch sử hóa đơn'}</h2>${staffDateRange.markup(h?.start||h?.day||'',h?.end||h?.day||'',ST.lang)}<div class="flow-grid">${rows.length?rows.map(b=>closedBillCard(b,true)).join(''):'<p class="empty">За эту дату чеков нет</p>'}</div>`}
  const start=ST.closedStart||ST.closedDate||'',end=ST.closedEnd||ST.closedDate||'',zone=snapshot.cafe.timezone||'Asia/Ho_Chi_Minh';
  const matchesDate=b=>{const day=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(b.closedAt));return !start||day>=start&&day<=(end||start)};
  const rows=bills.filter(matchesDate);
  const deleted=owner?Object.values(ST.bills).filter(b=>b.closed&&b.deletedAt&&billOrders(b.id).length&&matchesDate(b)):[];
  return dateField+(deleted.length?`<details class="deleted-bills"><summary>${ST.lang==='ru'?'Удалённые счета':'Hóa đơn đã xóa'} (${deleted.length})</summary><div class="flow-grid">${deleted.map(b=>closedBillCard(b)).join('')}</div></details>`:'')+`<div class="flow-grid">${rows.length?rows.map(b=>closedBillCard(b)).join(''):'<p class="empty">Закрытых счетов нет</p>'}</div>`;
 };
 const closedBillCard=(b,archived=false)=>{const os=billOrders(b.id),sum=billTotal(b.id),ru=ST.lang==='ru';return `<article class="closed-bill"><div class="closed-bill-head"><span>${b.tableId===null?'Online':ru?'Стол':'Bàn'} ${esc(b.table)}</span>${b.deletedAt?`<span class="deleted-label">${ru?'Удалён':'Đã xóa'}</span>`:''}</div><h3>${ru?'Итоговый счёт':'Hóa đơn cuối cùng'}</h3>${b.closedWithoutPrint?'<span class="bill-no-print-label">'+(ru?'Закрыт без печати':'Đóng không in')+'</span>':''}<p>${os.length} ${ru?'заказ(а) в одном счёте':'lượt gọi món trong một hóa đơn'} · ${new Date(b.closedAt).toLocaleString(ru?'ru-RU':'vi-VN')}</p>${receiptSummary(os,b.splitChecks)}<div class="closed-bill-total"><span>${ru?'Итого по счёту':'Tổng hóa đơn'}</span><strong>${vnd(sum)}</strong></div>${snapshot.me.can_review_bills===true?`<button type="button" class="btn ghost sm" ${b.deletedAt?'data-restore-bill':'data-delete-bill'}="${b.id}">${b.deletedAt?(ru?'Восстановить':'Khôi phục'):(ru?'Удалить':'Xóa')}</button>`:''}</article>`};

accept=id=>(options.incoming||[]).find(g=>g.id===id)?.channel?options.onWebAccept?.(id):options.onGuestAccept?.(id);toKitchen=id=>command('send',staffServerState.orderCommand(ST,'send',id).b);
kReady=(id,station)=>command('station_ready',staffServerState.orderCommand(ST,'station_ready',id,{station}).b);
kItem=(id,index)=>{const i=ST.orders.find(o=>o.id===id)?.items[index];if(i)return command('item_ready',staffServerState.orderCommand(ST,'item_ready',id,{item_id:i.id,ready:!i.done}).b)};
served=(id,station)=>command('serve',staffServerState.orderCommand(ST,'serve',id,{station}).b);
closeBill=async(id,pays)=>{const bill=snapshot.bills.find(b=>b.id===id);if(!bill||bill.status!=='open'){options.onNotice(ST.lang==='ru'?'Этот счёт уже закрыт. Данные обновляются.':'Hóa đơn đã đóng. Đang cập nhật.');return false}return !!await command('bill_close',staffFlowContract.closeBody(snapshot,id,pays));};
openTipQr=()=>options.onProfile();
commitED=async send=>{syncED();const draft=structuredClone(ED);if(!draft.items.length)return;draft.items=draft.items.map(i=>({...i,serverId:M[i.mid]?.serverId}));const request=staffFlowContract.editBody(snapshot,draft,send);if(draft.onlineBill)request.b.online_bill=draft.onlineBill;if(await command(request.a,request.b)){closeEditor();save();options.onRender()}};
el.querySelectorAll?.('[data-a=accept]');
// Pending guest submissions retain their exact server ID, quotes, notes and check names.
for(const g of options.incoming||[]){const items=[];for(const ck of g.checks)for(const [n,i] of ck.items.entries()){const mid='incoming:'+g.id+':'+ck.id+':'+n;M[mid]={...i.names,p:i.price,st:(snapshot.menu.find(m=>m.id===i.id)?.station||i.station)==="bar"?"b":"k"};items.push({mid,qty:i.quantity,note:(g.checks.length>1?'Чек '+ck.label+'. ':'')+(i.note||'')})}ST.orders.push({id:g.id,no:g.id.slice(0,8),status:'new',table:g.channel==='online'?'№'+g.id.slice(0,6):g.table,items,createdAt:Date.parse(g.created_at),check:g.checks.length===1?g.checks[0].label:'',src:'qr',lang:g.lang,wishes:g.wishes||[],comment:g.channel?(g.channel==='online'?'ОНЛАЙН ЗАКАЗ':'ЗАКАЗ ПО QR')+(g.phone?' · '+g.phone:'')+(g.comment?' · '+g.comment:''):(g.comment||''),seed:false})}
for(const q of options.services||[]){const b=ST.bills[q.bill_id];if(b){b.req={at:Date.parse(q.created_at),pay:q.method==='qr_transfer'?'qr':q.method,check:q.check,paid:q.paid};(b.reqs||=[]).push(b.req)}}
hallMap=()=>{
 const ru=ST.lang==='ru',isSunSea=snapshot.menu.some(item=>String(item.external_key||'').startsWith('sunsea|'));
 const activeTables=snapshot.tables.filter(tb=>tb.active!==false);
 const byLabel=new Map(activeTables.map(tb=>[String(tb.label),tb]));
 const capacity=slot=>slot.min===slot.max?String(slot.max):slot.min+'–'+slot.max;
 const card=(tb,slot)=>{
  const bill=snapshot.bills.find(b=>b.table_id===tb.id&&b.status==='open'),os=bill?ST.orders.filter(o=>o.bill===bill.id):[];
  const waiting=(options.incoming||[]).some(g=>g.table===tb.label),req=bill&&(options.services||[]).some(q=>q.bill_id===bill.id&&!q.done);
  const state=waiting?'waiting':!bill?'free':req?'bill':os.some(o=>o.status==='ready'||['bar','kitchen'].some(scope=>pendingServe(o,scope)))?'ready':os.some(o=>['accepted','cooking'].includes(o.status))?'cook':os.some(o=>o.status==='new')?'new':'eat';
  const label=(ru?{waiting:'Ожидает заказ',free:'Свободен',bill:'Просит счёт',ready:'Можно выносить',cook:'Готовится',new:'Новый заказ',eat:'Занят'}:{waiting:'Chờ gọi món',free:'Còn trống',bill:'Yêu cầu tính tiền',ready:'Sẵn sàng phục vụ',cook:'Đang chuẩn bị',new:'Đơn mới',eat:'Đang dùng bữa'})[state];
  const sum=os.reduce((n,o)=>n+tot(o),0),seats=slot?capacity(slot):tb.seats;
  const position=slot?' style="left:'+slot.x/6+'%;top:'+slot.y/9+'%;width:'+slot.w/6+'%;height:'+slot.h/9+'%"':'';
  return '<div class="hall-table '+state+(bill?' is-occupied':'')+(slot?' hall-plan-table'+(slot.kind==='booth'?' is-booth':'')+(slot.group?' in-room':''):'')+'"'+position+'><button type="button" class="hall-table-main" data-ht="'+esc(tb.label)+'" aria-label="'+(ru?'Стол ':'Bàn ')+esc(tb.label)+', '+seats+(ru?' мест, ':' chỗ, ')+label+'"><strong>'+esc(tb.label)+'</strong><span>'+seats+(ru?' мест':' chỗ')+'</span><small>'+label+'</small>'+(bill?'<em>'+vnd(sum)+'</em>':'')+'</button>'+(options.onQr?'<button type="button" class="hall-table-qr" data-hall-qr="'+esc(tb.id)+'" aria-label="QR меню стола '+esc(tb.label)+'">QR</button>':'')+'</div>';
 };
 const planned=isSunSea?SUNSEA_LAYOUT.tables.filter(slot=>byLabel.has(String(slot.id))):[];
 const seen=new Set(planned.map(slot=>String(slot.id)));
 const extras=activeTables.filter(tb=>!seen.has(String(tb.label)));
 const floor='<div class="server-hall-plan-scroll" tabindex="0" aria-label="'+(ru?'План зала Sun&Sea, можно прокрутить горизонтально':'Sơ đồ Sun&Sea, có thể cuộn ngang')+'"><div class="server-hall-plan"><div class="hall-plan-door" aria-hidden="true">⌄<span>'+(ru?'Вход':'Lối vào')+'</span></div><div class="hall-plan-aisle" aria-hidden="true">'+(ru?'ПРОХОД':'LỐI ĐI')+'</div><div class="hall-plan-room" aria-hidden="true"><span>'+(ru?'Зал · 30 мест':'Phòng · 30 chỗ')+'</span></div>'+planned.map(slot=>card(byLabel.get(String(slot.id)),slot)).join('')+'</div></div>';
 const cells=isSunSea?floor+(extras.length?'<div class="server-hall-grid">'+extras.map(tb=>card(tb)).join('')+'</div>':''):'<div class="server-hall-grid">'+activeTables.map(tb=>card(tb)).join('')+'</div>';
 const openTables=snapshot.tables.filter(tb=>snapshot.bills.some(b=>b.table_id===tb.id&&b.status==='open'));
 const openSummary=matchMedia('(max-width:760px)').matches&&openTables.length?'<div class="server-hall-open"><strong>'+(ru?'Открытые столы':'Bàn đang mở')+' · '+openTables.length+'</strong><div>'+openTables.map(tb=>'<button type="button" data-ht="'+esc(tb.label)+'">'+(ru?'Стол ':'Bàn ')+esc(tb.label)+'</button>').join('')+'</div></div>':'';
 return '<div class="server-hall"><div class="server-hall-heading"><h3>'+(ru?'Карта зала':'Sơ đồ bàn')+'</h3><span>'+activeTables.length+(ru?' столов · ':' bàn · ')+activeTables.reduce((n,t)=>n+t.seats,0)+(ru?' мест':' chỗ')+'</span></div>'+openSummary+cells+'<div class="server-hall-legend"><span>○ '+(ru?'Свободен':'Còn trống')+'</span><span>● '+(ru?'Ожидает заказ':'Chờ gọi món')+'</span><span>● '+(ru?'Занят':'Đang dùng bữa')+'</span><span>● '+(ru?'Можно выносить':'Sẵn sàng phục vụ')+'</span></div></div>';
};
el.classList.add('original-flow');
if(options.screen==='history')ST.closedView='history';
if(features.kitchen===false&&options.screen==='prep'){el.textContent=ST.lang==='ru'?'Экран кухни отключён':'Màn hình bếp đã tắt'}else if(features.kitchen===false&&options.screen==='workbench'){rWaiter(el)}else if(options.screen==='menu'){rStop(el)}else if(options.screen==='workbench'){el.innerHTML='<section><h2>'+esc(ST.lang==='ru'?'Заказы':'Đơn hàng')+'</h2><div id=\"flow-waiter-pane\"></div></section><section><h2>'+esc(ST.lang==='ru'?'Кухня и бар':'Bếp & Bar')+'</h2><div id=\"flow-prep-pane\"></div></section>';el.classList.add('flow-workbench');rWaiter(el.querySelector('#flow-waiter-pane'));rKitchen(el.querySelector('#flow-prep-pane'))}else if(options.screen==='prep'){if(['bar','kitchen'].includes(snapshot.me.role)&&ST.ktab!=='stop')ST.ktab=snapshot.me.role;rKitchen(el);if(['bar','kitchen'].includes(snapshot.me.role))el.querySelectorAll('[data-kt]').forEach(b=>{if(![snapshot.me.role,'stop'].includes(b.dataset.kt))b.remove()})}
else rWaiter(el);
el.querySelectorAll('.oc .side>b').forEach(number=>{if(number.textContent.startsWith('№'))number.classList.add('online-code')});
el.querySelectorAll('[data-contact]').forEach(b=>b.onclick=()=>options.onContact?.(b.dataset.contact));
el.querySelectorAll('[data-a=accept]').forEach(b=>{
 if(options.incoming?.find(g=>g.id===b.dataset.id)?.repeat_contact){
  const warning=document.createElement('strong');
  warning.textContent=ST.lang==='ru'?'Повторный заказ за 15 минут. Сверьте с гостем.':'Đơn lặp trong 15 phút. Vui lòng xác nhận với khách.';
  warning.style.flexBasis='100%';b.before(warning);
 }
 const edit=document.createElement('button');edit.type='button';edit.className='btn ghost sm';edit.textContent='✎';edit.setAttribute('aria-label',ST.lang==='ru'?'Редактировать заказ':'Chỉnh sửa đơn');edit.title=ST.lang==='ru'?'Редактировать заказ':'Chỉnh sửa đơn';edit.onclick=()=>options.onIncomingEdit?.(b.dataset.id);b.before(edit);const field=document.createElement('label');field.className='incoming-table-field';field.textContent='Номер стола';const input=document.createElement('input');input.type='text';input.inputMode='numeric';input.maxLength=40;input.placeholder='Введите номер';input.dataset.incomingTable=b.dataset.id;input.value=options.incomingDraft?.(b.dataset.id)?.table||((options.incoming||[]).find(g=>g.id===b.dataset.id)?.table||'').replace(/^—$/,'');input.oninput=()=>{options.onIncomingTable?.(b.dataset.id,input.value);const tableNumber=input.closest('.oc')?.querySelector('.side>b');if(tableNumber)tableNumber.textContent=input.value.trim()||'—'};field.append(input);if(options.incoming.find(g=>g.id===b.dataset.id)?.channel==='table')edit.before(field);const decline=document.createElement('button');decline.type='button';decline.className='btn ghost sm';decline.textContent=ST.lang==='ru'?'Отклонить':'Từ chối';decline.onclick=()=>{if(confirm(ST.lang==='ru'?'Отклонить этот заказ?':'Từ chối đơn này?'))((options.incoming||[]).find(g=>g.id===b.dataset.id)?.channel?options.onWebReject?.(b.dataset.id):options.onCommand('guest_reject',{submission_id:b.dataset.id}))};b.after(decline);
  // A shift controls notifications, not the server permission to accept an order.
  b.disabled=false;b.onclick=async()=>{const label=b.textContent;b.disabled=true;b.textContent=ST.lang==='ru'?'Отправляем в работу…':'Đang chuyển việc…';try{const saved=await accept(b.dataset.id);if(saved)options.onRender()}finally{if(b.isConnected){b.disabled=false;b.textContent=label}}};
});
// Signed QR links expire in five minutes. Request fresh links for each bill.
// Never substitute the person printing for the waiter who took the order.
async function receiptCodes(orders, language = ST.lang) {
  if (!features.receipt_qr || !options.loadReceiptProfile) return [];
  const waiter = orders.filter(o=>o.waiter).sort((a,b)=>
    (a.acceptedAt || a.createdAt) - (b.acceptedAt || b.createdAt))[0]?.waiter;
  const load = async () => {
    const profile = await options.loadReceiptProfile();
    if (profile.cafe_id !== cafe.id) return [];
    const member = profile.members.find(m=>m.id===waiter && m.active && !m.deleted_at);
    const ru = language==='ru';
    const codes = [
      [profile.settings.payment_url, ru?'Оплата счёта':'Thanh toán'],
      [member?.tip_url, ru?'Чаевые официанту':'Tiền tip cho nhân viên']
    ];
    return codes.filter(([src])=>src && src.startsWith(
      'https://vppgtrbewgqigfinknex.supabase.co/storage/v1/object/sign/restaurant-qr/'+cafe.id+'/'));
  };
  return Promise.race([load().catch(()=>[]), new Promise(resolve=>setTimeout(()=>resolve([]),5000))]);
}

async function addReceiptCodes(parent,codes) {
  const doc = parent.ownerDocument;
  const row = doc.createElement('div');
  row.className = 'receipt-codes';
  await Promise.all(codes.map(async ([src,label])=>{
    const figure = doc.createElement('figure');
    const img = doc.createElement('img');
    const caption = doc.createElement('figcaption');
    caption.textContent = label;
    img.alt = label;
    img.src = src;
    figure.append(img,caption);
    row.append(figure);
    const ready = await Promise.race([
      img.decode().then(()=>true,()=>false),
      new Promise(resolve=>setTimeout(()=>resolve(false),5000))
    ]);
    if (!ready) figure.remove();
  }));
  if (row.childElementCount) parent.append(row);
}

function printedBillLine(item) {
 const dish=M[item.mid];
 const name=dish.vi || dish.en || dish.ru || 'Món ăn';
 const note=item.note ? '<span class="note">'+esc(item.note)+'</span>' : '';
 return '<li><span>'+item.qty+'×</span><span><b>'+esc(name)+'</b>'+note+'</span><span>'+vnd(dish.p*item.qty)+'</span></li>';
}
const printReceipt=async(id,checks)=>{
 const bill=ST.bills[id];if(!bill)return;
 const orders=billOrders(bill.id),rows=aggItems(orders);
 const frame=document.createElement('iframe');frame.title='Чек для печати';frame.style.cssText='position:fixed;left:-10000px;top:0;width:80mm;height:100mm;border:0;opacity:0';document.body.append(frame);
 const pages=checks?receiptGroups(orders,checks):[rows];
 const doc=frame.contentDocument;doc.open();doc.write('<!doctype html><html lang="vi"><meta charset="utf-8"><title>Hóa đơn</title><style>ul{padding:0}.receipt-codes{display:flex;justify-content:center;gap:2mm;margin-top:4mm;break-inside:avoid}figure{margin:0;width:35mm;text-align:center;font:bold 11px Arial}figure img{display:block;width:31mm;height:31mm;object-fit:contain;margin:0 auto 1mm}body{font:14px Arial,sans-serif;width:72mm;margin:0;padding:4mm;color:#111}h1{font-size:18px}li{display:flex;justify-content:space-between;gap:8px;padding:5px 0;border-bottom:1px dashed #999}strong{display:block;text-align:right;font-size:20px;margin-top:12px}@page{size:80mm auto;margin:0}section+section{break-before:page}.tr,.note{display:block}</style>'+pages.map((items,n)=>'<section><h1>'+esc(cafe.name)+'</h1><p>'+(bill.tableId===null?'Đơn trực tuyến ':'Bàn ')+esc(bill.table)+' · '+new Date().toLocaleString('vi-VN')+'</p>'+(pages.length>1?'<h2>'+'Hóa đơn'+' '+(n+1)+' / '+pages.length+'</h2>':'')+'<ul>'+items.map(printedBillLine).join('')+'</ul><strong>Tổng cộng: '+vnd(tot({items}))+'</strong></section>').join('')+'</html>');doc.close();
 const codes=await receiptCodes(orders, "vi");
 await Promise.all(Array.from(doc.querySelectorAll('section'),page=>addReceiptCodes(page,codes)));
 frame.contentWindow.focus();frame.contentWindow.print();setTimeout(()=>frame.remove(),60000);
};
// Included inside renderFlow by build-flow.py. Keep historical line IDs across reorders.
function receiptGroups(orders, checks) {
  const lines = new Map(orders.flatMap(o => o.items.map(i => [i.id, i])));
  return checks.map(check => check.map(({id, qty}) => ({...lines.get(id), qty})));
}

function receiptSummary(orders, checks) {
  if (!checks) return billChecks(orders) || '<ul class="lines bill">'+aggItems(orders).map(billLine).join('')+'</ul>';
  return receiptGroups(orders, checks).map((items, n) =>
    '<div class="ckh"><b>'+esc(t('check'))+' '+(n+1)+'</b><span>'+vnd(tot({items}))+
    '</span></div><ul class="lines bill">'+items.map(billLine).join('')+'</ul>').join('');
}

function splitEditor(bill, orders, previous) {
  const ru = ST.lang === 'ru';
  const lines = orders.flatMap(o => o.items);
  const groups = previous ? structuredClone(previous) : [[]];
  let active = 0;
  const panel = $('sheetIn');
  const count = (group, line) => group.find(i => i.id === line.id)?.qty || 0;
  const left = line => line.qty - groups.reduce((n, group) => n + count(group, line), 0);
  const check = ru ? 'Чек' : 'Phiếu';
  function draw() {
    const rest = lines.reduce((n, i) => n + left(i), 0);
    const current = groups[active];
    const totals = receiptGroups(orders, groups).map(items => tot({items}));
    const valid = groups.length > 1 && groups.every(g => g.length) && lines.every(i => left(i) === 0)
      && totals.reduce((a,b) => a+b, 0) === billTotal(bill.id);
    panel.innerHTML = `<div class="split-editor">
      <h2>${ru?'Разделить счёт':'Tách hóa đơn'}</h2>
      <div class="split-tabs">${groups.map((g,n) => `<button type="button" class="btn ghost" data-group="${n}" aria-pressed="${n===active}">${check} ${n+1} · ${vnd(totals[n])}</button>`).join('')}
      <button type="button" class="btn ghost" data-next ${!rest?'hidden':''} ${!rest || groups.some(g=>!g.length)?'disabled':''}>+ ${check} ${groups.length+1}</button></div>
      <p>${ru?'Нажмите на блюдо, чтобы добавить порцию. Минус вернёт её в список.':'Chạm món để thêm một phần. Nhấn trừ để trả lại.'}</p>
      ${lines.map((i,n) => `<div class="split-row">
        <button type="button" data-add="${n}" aria-disabled="${!left(i)}">
          <strong>${esc(nm(i.mid,ST.lang))}</strong> ${esc(i.note||'')}
          <small>${vnd(M[i.mid].p)} · ${ru?'Осталось':'Còn'} ${left(i)} / ${i.qty}</small>
        </button>
        <b>${count(current,i)}×</b>
        <button type="button" class="btn ghost" data-minus="${n}" aria-label="${ru?'Вернуть':'Trả lại'} ${esc(nm(i.mid,ST.lang))}" ${count(current,i)?'':'disabled'}>−</button>
      </div>`).join('')}
      <div class="split-footer"><strong role="status">${rest?(ru?'Осталось порций · ':'Còn lại · ')+rest:(ru?'Все порции распределены':'Đã chia hết')}</strong>
      <div class="split-tabs"><button type="button" class="btn ghost" data-back>${ru?'Назад':'Quay lại'}</button>
      ${groups.length>1 && !current.length?'<button class="btn ghost" data-remove>'+(ru?'Убрать пустой чек':'Xóa phiếu trống')+'</button>':''}
      <button type="button" class="btn" data-done ${valid?'':'disabled'}>${ru?'Проверить чеки':'Xem phiếu'}</button></div></div></div>`;
    panel.querySelector('.split-editor').onclick = e => {
      const button = e.target.closest('button');
      if (!button || button.disabled || button.getAttribute('aria-disabled')==='true') return;
      const d = button.dataset;
      if ('back' in d) return showBillPreview(bill.id, previous);
      if ('done' in d && valid) return showBillPreview(bill.id, groups);
      if ('group' in d) active = Number(d.group);
      if ('next' in d) active = groups.push([])-1;
      if ('remove' in d) { groups.splice(active,1); active = 0; }
      if ('add' in d || 'minus' in d) {
        const line = lines[d.add ?? d.minus];
        const item = current.find(x => x.id === line.id);
        if ('add' in d && left(line)>0) {
          if (item) item.qty++;
          else current.push({id:line.id, qty:1, price:M[line.mid].p});
        } else if ('minus' in d && item && --item.qty===0) current.splice(current.indexOf(item),1);
      }
      const y = panel.scrollTop;
      draw();
      panel.scrollTop = y;
    };
  }
  draw();
  panel.scrollTop = 0;
}

function previewBill(id, checks) {
  const bill = ST.bills[id];
  if (!bill) return;
  const orders = billOrders(id);
  const ru = ST.lang==='ru';
  const panel = $('sheetIn');
  panel.classList.remove('ed-editor');
  panel.innerHTML = `<h2>${bill.tableId===null?'Online · ':ru?'Счёт · стол ':'Hóa đơn · bàn '}${esc(bill.table)}</h2>
    ${receiptSummary(orders, checks)}
    <div class="btot"><strong>${vnd(billTotal(id))}</strong></div>
    <div data-receipt-footer></div>
    <p role="alert" id="issue-error" hidden></p>
    <div class="bill-issue-actions">
      <button type="button" class="btn ghost" id="split-start">${checks?(ru?'✎ Изменить чеки':'✎ Sửa phiếu'):(ru?'Разделить счёт':'Tách hóa đơn')}</button>
      ${checks?'<button class="btn ghost" id="split-reset">'+(ru?'Один чек':'Một phiếu')+'</button>':''}
      <button type="button" id="issue-bill-ok">${checks?(ru?'Выставить счета':'In các phiếu'):(ru?'Выставить счёт':'Tính tiền')}</button>
      <button type="button" id="issue-bill-cancel">${ru?'Отменить':'Hủy'}</button>
    </div>`;
  $('sheet').hidden = false;
  panel.scrollTop = 0;
  const footer = panel.querySelector('[data-receipt-footer]');
  const qr=receiptCodes(orders);
  qr.then(codes=>footer.isConnected && addReceiptCodes(footer,codes));
  if(orders.reduce((total,o)=>total+(o.items||[]).reduce((n,i)=>n+i.qty,0),0)<2)panel.querySelector('#split-start').hidden=true;
  panel.querySelector('#split-start').onclick = () => splitEditor(bill, orders, checks);
  if (features.split===false) panel.querySelector('#split-start').hidden=true;
  if (checks) panel.querySelector('#split-reset').onclick = () => showBillPreview(id);
  panel.querySelector('#issue-bill-cancel').onclick = closeEditor;
  panel.querySelector('#issue-bill-ok').onclick = async function() {
    if(this.disabled)return;
    const buttons = panel.querySelectorAll('button');
    buttons.forEach(b=>b.disabled=true);
    const r = this.dataset.request ||= crypto.randomUUID();
    const normalLabel=this.textContent;
    this.textContent=ru?'Отправляем…':'Đang gửi…';
    try {
      const body = {bill_id:id,version:bill.version};
      if (checks) body.split_checks = checks;
      const result=bill.closed || !options.onIssueBill ? 'browser' : await options.onIssueBill(body,r,await qr);
      if(!result)throw Error('ISSUE_UNCONFIRMED');
      const mode=options.onPrintReceipt ? await options.onPrintReceipt(id,r) : result===true?'browser':result;
      if (mode===false) return;
      if (mode==='browser') await printReceipt(id, checks);
      closeEditor();
      options.onRender();
    } catch(e) {
      const error=panel.querySelector('#issue-error');
      error.textContent=globalThis.receiptPrinter?.problem(e,!ru) || (ru?'Проверьте заказ и соединение.':'Vui lòng kiểm tra kết nối.');
      error.hidden=false;
    } finally { this.textContent=normalLabel; buttons.forEach(b=>b.disabled=false); }
  };
}

const showBillPreview=previewBill;
el.querySelectorAll('.oc [data-a="kitchen"]').forEach(b=>b.textContent=ST.lang==='ru'?'Принять':'Nhận đơn');
el.querySelectorAll('.oc [data-a="bill"]').forEach(button=>button.onclick=async()=>{
 if(button.disabled)return;
 button.disabled=true;
 try{
  showBillPreview(button.dataset.id);
  if(options.singleTapPrint)await $('sheetIn').querySelector('#issue-bill-ok').onclick();
 }finally{if(button.isConnected)button.disabled=false}
});
el.querySelectorAll('[data-split-bill]').forEach(button=>button.onclick=()=>{
 const bill=ST.bills[button.dataset.splitBill];
 if(bill && !bill.closed){
  $('sheet').hidden=false;
  splitEditor(bill,billOrders(bill.id),null);
 }
});
// Closing without printing is a distinct, owner/admin-only server operation.
async function closeWithoutPrint(button,id) {
 const bill=ST.bills[id],ru=ST.lang==='ru';
 if(!bill||bill.closed||snapshot.me.can_review_bills!==true||button.disabled)return;
 if(!window.confirm(ru?'Точно хотите закрыть заказ без печати чека?':'Bạn có chắc muốn đóng đơn mà không in hóa đơn?'))return;
 button.disabled=true;
 try{
  const request=button.dataset.request ||= crypto.randomUUID();
  if(await options.onCloseWithoutPrint?.({bill_id:id,version:bill.version},request)){
   closeEditor();options.onRender();
   window.saveNotice?.show(ru?'Заказ закрыт без печати чека':'Đã đóng đơn mà không in hóa đơn');
  }
 }finally{if(button.isConnected)button.disabled=false}
}
if(snapshot.me.can_review_bills===true && options.onCloseWithoutPrint){
 for(const card of el.querySelectorAll('.oc.v2')){
  const id=card.querySelector('[data-a=bill]')?.dataset.id;
  if(!id||ST.bills[id]?.closed)continue;
  const button=document.createElement('button');
  button.type='button';button.className='bill-close-without-print';
  button.textContent=ST.lang==='ru'?'Закрыть без печати чека':'Đóng không in hóa đơn';
  button.onclick=()=>closeWithoutPrint(button,id);
  card.querySelector('.main')?.append(button);
 }
}


// One shared interaction for both stations. Only intentional horizontal drags count.
for(const card of el.querySelectorAll('.oc.v2')){
 const toggles=[...card.querySelectorAll('.floor-toggle')];
 if(toggles.length&&toggles.every(b=>b.getAttribute('aria-pressed')==='true')){
  const tick=document.createElement('span');
  tick.className='floor-complete';
  tick.textContent='✓';
  tick.title=ST.lang==='ru'?'Всё вынесено':'Đã phục vụ tất cả';
  card.querySelector('.side b')?.after(tick);
 }
 for(const button of toggles){
  const section=button.closest('.order-station');
  const {ticket,area}=button.dataset;
  const order=ST.orders.find(o=>o.id===ticket);
  if(!order||button.disabled)continue;
  const lines=Object.fromEntries(stationItems(order,area).map(i=>[i.id,i.qty]));
  const marked=button.getAttribute('aria-pressed')==='true';
  const save=value=>{if(value!==marked)options.onFloorMark?.(ticket,area,value,lines)};
  let start=null,ignoreUntil=0;
  button.onclick=e=>{if(!e.detail||performance.now()>ignoreUntil)save(!marked)};
  section.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   start={x:e.clientX,y:e.clientY,id:e.pointerId};
  };
  function clear(){
   start=null;
   section.style.removeProperty('translate');
   section.classList.remove('floor-drag');
  }
  section.onpointercancel=clear;
  section.onpointermove=e=>{
   if(start?.id!==e.pointerId)return;
   const dx=e.clientX-start.x,dy=e.clientY-start.y;
   if(Math.hypot(dx,dy)<10)return;
   ignoreUntil=performance.now()+450;
   if(Math.abs(dy)*1.7>Math.abs(dx)){clear();return}
   section.setPointerCapture(e.pointerId);
   section.classList.add('floor-drag');
   section.style.translate=Math.sign(dx)*Math.min(22,Math.abs(dx)/4)+'px';
  };
  section.onpointerup=e=>{
   if(start?.id!==e.pointerId)return;
   const dx=e.clientX-start.x,dy=e.clientY-start.y;
   clear();
   if(Math.abs(dx)>=56&&Math.abs(dx)>Math.abs(dy)*1.7){
    ignoreUntil=performance.now()+450;
    save(dx>0);
   }
  };
 }
}

swipeCards(el);
if(options.screen==='tables'||options.screen==='history'){el.querySelector('.tabs')?.closest('.row')?.remove();el.querySelector('.waiter-secondary')?.remove()}
if(el.querySelector('[data-range-picker]')){const isHistory=options.screen==='history';const h=options.history;staffDateRange.bind(el,{start:isHistory?(h?.start||h?.day||''):(ST.closedStart||ST.closedDate||''),end:isHistory?(h?.end||h?.day||''):(ST.closedEnd||ST.closedDate||''),lang:ST.lang,timezone:snapshot.cafe.timezone||'Asia/Ho_Chi_Minh',onApply:(start,end)=>{if(isHistory){if(start)options.onHistoryRange?.(start,end);else options.onHistory?.(null)}else{ST.closedDate='';ST.closedStart=start;ST.closedEnd=end;save();options.onRender()}}});}
el.querySelectorAll('[data-restore-bill]').forEach(button=>button.onclick=()=>options.onRestoreBill?.(button.dataset.restoreBill));
el.querySelectorAll('[data-delete-bill]').forEach(button=>button.onclick=()=>options.onDeleteBill?.(button.dataset.deleteBill));
if(options.headerManaged)el.querySelector('.who')?.remove();
if(snapshot.me.role!=='waiter')el.querySelector('.waiter-secondary')?.remove();
const select=el.querySelector('#meSel');if(select){select.value=ST.me;select.disabled=true;select.setAttribute('aria-label',ST.lang==='ru'?'Ваш аккаунт':'Tài khoản của bạn')}
const shift=el.querySelector('#shiftBtn');if(shift)shift.onclick=()=>options.onShift(!ST.shift[ST.me]);
  const manual=el.querySelector('#manualBtn');if(manual)manual.remove();
// Only authenticated assignment may edit a draft; others can view status.
el.querySelectorAll('[data-a=edit],[data-a=kitchen],[data-a=served]').forEach(b=>{const o=ST.orders.find(o=>o.id===b.dataset.id);if(snapshot.me.role==='waiter'&&o?.waiter!==ST.me)b.disabled=true});
el.querySelectorAll('[data-a=edit]').forEach(b=>{const o=ST.orders.find(o=>o.id===b.dataset.id);if(o?.status!=='accepted')b.remove()});
el.querySelectorAll('[data-a=edit]').forEach(button=>{
 button.setAttribute('aria-label',ST.lang==='ru'?'Редактировать заказ':'Chỉnh sửa đơn');
 button.textContent='✎';
});
const baseEditor=openEditor;
openEditor=(id,parent)=>{
 baseEditor(id,parent);
 if(parent && ST.bills[parent.bill]?.tableId===null){ED.onlineBill=parent.bill;drawEditor()}
};
const originalDraw=drawEditor;drawEditor=()=>{originalDraw();if(!ED.id){const old=$('sheetIn').querySelector('#edTable');if(old&&ED.onlineBill){old.closest('.row').remove();$('sheetIn').querySelector('h2').textContent=(ST.lang==='ru'?'Дозаказ · Онлайн ':'Gọi thêm · Online ')+ED.table;}else if(old){const select=document.createElement('select');select.id='edTable';for(const t of snapshot.tables){const option=document.createElement('option');option.value=t.label;option.textContent=t.label;option.selected=t.label===String(ED.table);select.append(option)}old.replaceWith(select)}const field=document.createElement('label');field.textContent=ST.lang==='ru'?'Чек':'Hóa đơn';const input=document.createElement('input');input.id='edCheck';input.maxLength=80;input.value=ED.check||'Общий счёт';input.oninput=()=>ED.check=input.value;field.append(input);$('sheetIn').querySelector('.ed').before(field)}};
const baseDraw=drawEditor;drawEditor=()=>{baseDraw();const sheet=$('sheetIn'),picker=sheet?.querySelector('#edPick .picker');if(!picker)return;
 sheet.classList.add('ed-editor');ED.categoryOpen=ED.categoryOpen||{};
 const groups=new Map();for(const button of [...picker.querySelectorAll('[data-add]')]){const item=M[button.dataset.add],parts=String(item?.externalKey||'').split('|'),key=parts[0]==='sunsea'||parts[0]==='chez'?parts[1]:parts[0],category=CATALOG_CATEGORIES[key],groupKey=category?key:item?.st==='b'?'other-bar':'other-kitchen';if(!groups.has(groupKey))groups.set(groupKey,{name:category?.[ST.lang]||category?.ru||(ST.lang==='ru'?(item?.st==='b'?'Напитки':'Блюда'):(item?.st==='b'?'Đồ uống':'Món ăn')),buttons:[]});groups.get(groupKey).buttons.push(button);
 const number=window.sunSeaPrintedNumbers?.[item?.externalKey];if(number){const badge=document.createElement('span');badge.className='ed-item-number';badge.textContent='№ '+number;button.prepend(badge)}}
 picker.replaceChildren();picker.classList.add('ed-category-list');for(const [key,group] of groups){const section=document.createElement('details');section.className='ed-category';section.dataset.category=key;section.open=ED.categoryOpen[key]??key===groups.keys().next().value;const summary=document.createElement('summary');summary.innerHTML='<strong>'+esc(group.name)+'</strong><span>'+group.buttons.length+'</span>';const grid=document.createElement('div');grid.className='ed-category-grid';grid.append(...group.buttons);section.append(summary,grid);section.addEventListener('toggle',()=>{if(!ED.search)ED.categoryOpen[key]=section.open});picker.append(section)}
 const search=document.createElement('input');search.type='search';search.className='ed-menu-search';search.placeholder=ST.lang==='ru'?'Найти блюдо по названию…':'Tìm món…';search.setAttribute('aria-label',search.placeholder);search.value=ED.search||'';picker.before(search);const empty=document.createElement('p');empty.className='ed-search-empty';empty.textContent=ST.lang==='ru'?'Блюдо не найдено':'Không tìm thấy món';picker.after(empty);
 const filter=()=>{ED.search=search.value;const q=search.value.trim().toLocaleLowerCase();let count=0;picker.querySelectorAll('.ed-category').forEach(section=>{let visible=0;section.querySelectorAll('[data-add]').forEach(button=>{const item=M[button.dataset.add],match=!q||[item?.vi,item?.ru,item?.en,window.sunSeaPrintedNumbers?.[item?.externalKey]].some(n=>String(n||'').toLocaleLowerCase().includes(q));button.hidden=!match;if(match){visible++;count++}});section.hidden=!visible;if(q&&visible)section.open=true;else if(!q)section.open=ED.categoryOpen[section.dataset.category]??section.dataset.category===groups.keys().next().value});empty.hidden=!!count};search.oninput=filter;search.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();picker.querySelector('[data-add]:not([hidden])')?.click()}};filter();
 sheet.querySelectorAll('[data-note]').forEach((input,k)=>{input.maxLength=300;input.id='edNote'+k;const notes=document.createElement('details');
  notes.className='line-notes';
  const summary=document.createElement('summary');
  summary.textContent=ST.lang==='ru'?'✎ Заметки':'✎ Ghi chú';
  notes.open=!!input.value;
  input.before(notes);
  notes.append(summary,input);
 });
 const header=sheet.firstElementChild,lines=sheet.querySelector('.ed'),footer=sheet.lastElementChild,content=document.createElement('div'),cart=document.createElement('section');content.className='ed-editor-scroll';cart.className='ed-cart';cart.setAttribute('aria-label',ST.lang==='ru'?'Текущий заказ':'Đơn hiện tại');for(const node of [...sheet.children])if(node!==header&&node!==lines&&node!==footer)content.append(node);const heading=document.createElement('div');heading.className='ed-cart-heading';heading.innerHTML='<strong>'+(ST.lang==='ru'?'Текущий заказ':'Đơn hiện tại')+'</strong><span>'+ED.items.reduce((n,i)=>n+i.qty,0)+'</span>';cart.append(heading,lines,footer);sheet.append(content,cart)};
const originalOpen=openEditor;openEditor=(id,parent)=>{originalOpen(id,parent);if(ED){ED.check=parent?.check||'Общий счёт';const input=$('sheetIn').querySelector('#edCheck');if(input)input.value=ED.check}};
const originalClose=closeEditor;closeEditor=()=>{$('sheetIn')?.classList.remove('ed-editor');originalClose()};
// Reorders keep the existing bill and historical lines intact. Only the new
// quantities are submitted; the complete bill is shown before saving.
const openStandardEditor=openEditor;
openEditor=(id,parent)=>{
 if(id||!parent?.bill)return openStandardEditor(id,parent);
 const bill=ST.bills[parent.bill];
 if(!bill||bill.closed)return;
 ED={id:null,table:bill.table,check:parent.check,lang:parent.lang,items:[],comment:'',wishes:[],reorderBill:bill.id};
 const panel=$('sheetIn'),ru=ST.lang==='ru';
 const title=(ru?'Дозаказ · ':'Gọi thêm · ')+(bill.tableId===null?'Online ':ru?'Стол ':'Bàn ')+bill.table;
 const money=items=>items.reduce((total,i)=>total+M[i.mid].p*i.qty,0);
 const quantity=mid=>ED.items.find(i=>i.mid===mid)?.qty||0;
 const groups=new Map();
 for(const item of MENU){
  const parts=String(item.externalKey||'').split('|'),key=['sunsea','chez'].includes(parts[0])?parts[1]:parts[0];
  const category=CATALOG_CATEGORIES[key],groupKey=category?key:item.st==='b'?'other-bar':'other-kitchen';
  if(!groups.has(groupKey))groups.set(groupKey,{name:category?.[ST.lang]||category?.ru||(item.st==='b'?(ru?'Напитки':'Đồ uống'):(ru?'Блюда':'Món ăn')),items:[]});
  groups.get(groupKey).items.push(item);
 }
 const header=()=>'<header class="reorder-header"><h2>'+esc(title)+'</h2><button class="dismiss-x" type="button" id="edX" aria-label="'+(ru?'Закрыть':'Đóng')+'">×</button></header>';
 const change=(mid,delta)=>{
  const line=ED.items.find(i=>i.mid===mid);
  if(line){
   line.qty=Math.min(99,line.qty+delta);
   if(line.qty<=0)ED.items.splice(ED.items.indexOf(line),1);
  }else if(delta>0&&ED.items.length<100)ED.items.push({mid,qty:1,note:''});
 };
 function updatePicker(){
  panel.querySelectorAll('[data-reorder-count]').forEach(node=>{
   const n=quantity(node.dataset.reorderCount);
   node.textContent=n;
   node.previousElementSibling.disabled=!n;
   node.nextElementSibling.disabled=n>=99||(!n&&ED.items.length>=100);
  });
  panel.querySelector('[data-reorder-total]').textContent=vnd(money(ED.items));
  panel.querySelector('#reorder-ok').disabled=!ED.items.length;
 }
 function drawPicker(){
  panel.classList.add('reorder-editor');
  panel.innerHTML=header()+`<div class="reorder-toolbar"><input type="search" id="reorder-search" placeholder="${ru?'Найти блюдо…':'Tìm món…'}" aria-label="${ru?'Найти блюдо':'Tìm món'}"><small>${esc(ED.check||'')}</small></div>
   <div class="reorder-scroll">${[...groups].map(([key,group],i)=>`<details class="reorder-category" data-reorder-category="${esc(key)}" ${i===0?'open':''}>
    <summary>${esc(group.name)} <small>${group.items.length}</small></summary>
    ${group.items.map(item=>`<div class="reorder-line" data-reorder-item="${esc(item.id)}"><div><strong>${esc(nm(item.id,ST.lang))}</strong><small>${vnd(item.p)}</small></div>
     <div class="reorder-quantity"><button type="button" data-reorder-delta="-1" aria-label="${esc((ru?'Убрать ':'Bớt ')+nm(item.id,ST.lang))}">−</button><b data-reorder-count="${esc(item.id)}">0</b><button type="button" data-reorder-delta="1" aria-label="${esc((ru?'Добавить ':'Thêm ')+nm(item.id,ST.lang))}">+</button></div></div>`).join('')}
    </details>`).join('')}<p class="reorder-empty" hidden>${ru?'Блюда не найдены':'Không tìm thấy món'}</p></div>
    <footer class="reorder-footer"><strong data-reorder-total></strong><button id="reorder-ok" type="button">OK</button></footer>`;
  panel.querySelector('#edX').onclick=closeEditor;
  panel.querySelectorAll('[data-reorder-delta]').forEach(button=>button.onclick=()=>{
   change(button.closest('[data-reorder-item]').dataset.reorderItem,Number(button.dataset.reorderDelta));updatePicker();
  });
  const search=panel.querySelector('#reorder-search');
  search.oninput=()=>{
   ED.search=search.value;
   const q=search.value.trim().toLocaleLowerCase();
   let found=0;
   for(const category of panel.querySelectorAll('.reorder-category')){
    let count=0;
    for(const row of category.querySelectorAll('[data-reorder-item]')){
     const m=M[row.dataset.reorderItem],number=window.sunSeaPrintedNumbers?.[m.externalKey];
     const match=!q||[m.ru,m.vi,m.en,number].some(value=>String(value||'').toLocaleLowerCase().includes(q));
     row.hidden=!match;if(match)count++;
    }
    category.hidden=!count;found+=count;
    if(q&&count)category.open=true;
   }
   panel.querySelector('.reorder-empty').hidden=!!found;
  };
  search.value=ED.search||'';search.oninput();
  panel.querySelector('#reorder-ok').onclick=drawPreview;
  updatePicker();
 }
 function drawPreview(){
  const existing=billOrders(bill.id);
  panel.innerHTML=header()+`<div class="reorder-scroll reorder-preview">
   <h3>${ru?'В заказе уже есть':'Món đã gọi'}</h3>
   ${receiptSummary(existing)}
   <h3>${ru?'Дозаказ':'Món gọi thêm'}</h3>
   ${ED.items.map((item,index)=>`<div class="reorder-review-line"><div class="reorder-line"><div><strong>${esc(nm(item.mid,ST.lang))}</strong><small>${item.qty} × ${vnd(M[item.mid].p)}</small></div><strong>${vnd(M[item.mid].p*item.qty)}</strong></div><details ${item.note?'open':''}><summary>${ru?'✎ Заметки':'✎ Ghi chú'}</summary><input maxlength="300" data-reorder-note="${index}" value="${esc(item.note)}" aria-label="${ru?'Заметки к блюду':'Ghi chú món'}"></details></div>`).join('')}
   <label>${ru?'Комментарий к дозаказу':'Ghi chú đơn bổ sung'}<textarea id="reorder-comment" maxlength="800" rows="2">${esc(ED.comment)}</textarea></label></div>
   <footer class="reorder-footer reorder-review"><span>${ru?'Итого по заказу':'Tổng hóa đơn'} <strong>${vnd(billTotal(bill.id)+money(ED.items))}</strong></span><div><button id="reorder-back" type="button">${ru?'Назад':'Quay lại'}</button><button id="reorder-send" type="button">${ru?'Добавить в заказ':'Thêm vào đơn'}</button></div></footer>`;
  panel.querySelector('#edX').onclick=closeEditor;
  panel.querySelectorAll('[data-reorder-note]').forEach(input=>input.oninput=()=>ED.items[Number(input.dataset.reorderNote)].note=input.value);
  panel.querySelector('#reorder-comment').oninput=e=>ED.comment=e.target.value;
  panel.querySelector('#reorder-back').onclick=drawPicker;
  panel.querySelector('#reorder-send').onclick=async function(){
   if(this.disabled)return;
   const buttons=[...panel.querySelectorAll('button')];buttons.forEach(b=>b.disabled=true);
   try{
    const draft=structuredClone(ED);draft.items=draft.items.map(i=>({...i,serverId:M[i.mid].serverId}));
    const request=staffFlowContract.editBody(snapshot,draft,true);
    request.b.reorder_bill=bill.id;
    if(await command(request.a,request.b)){closeEditor();save();options.onRender()}
   }finally{if(panel.isConnected)buttons.forEach(b=>b.disabled=false)}
  };
 }
 drawPicker();$('sheet').hidden=false;
};
const closeReorderEditor=closeEditor;
closeEditor=()=>{$('sheetIn')?.classList.remove('reorder-editor');closeReorderEditor()};


if(manual)manual.onclick=()=>openEditor(null,{table:snapshot.tables[0]?.label,lang:'vi'});
openBillSheet=showBillPreview;
el.querySelectorAll('[data-ht]').forEach(b=>b.onclick=()=>{const tb=snapshot.tables.find(t=>t.label===b.dataset.ht),bl=Object.values(ST.bills).find(x=>!x.closed&&x.tableId===tb?.id);if(bl)openBillSheet(bl.id);else openEditor(null,{table:tb.label,lang:'vi',no:null})});
el.querySelectorAll('[data-hall-qr]').forEach(b=>b.onclick=()=>options.onQr?.(b.dataset.hallQr));

return {isEditing:()=>!$('sheet').hidden,close:closeEditor};
}
return {render:renderFlow,stop(){overlay?.remove();overlay=null}};})();
