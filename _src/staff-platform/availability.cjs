// Read-only public health check. No staff session, customer records or test orders.
const base = 'https://dellviktoriapro.github.io/qr-menu/';
const checks = [
  ['app/', 'operations.js?v='],
  ['app/operations.js', 'operationsUi'],
  ['sun-sea/', 'web-order-entry.js'],
  ['chez-oanh/', 'menu-public.js'],
  ['menu/', 'standard-menu.js'],
];

async function check(path, marker) {
  const api = !marker;
  const response = await fetch(api ? path : base + path, {
    signal: AbortSignal.timeout(15000),
    redirect: 'error',
    ...(api ? {
      method: 'POST',
      headers: { 'content-type': 'application/json', apikey: 'sb_publishable_02aoSyGU3H5SXUbsqwzeow_TyaxYKtq' },
      body: JSON.stringify({venue:'sun-sea'})
    } : {})
  });
  if (!response.ok) throw Error('HTTP ' + response.status);
  if (api) {
    // A deliberate subscription pause is not an outage.
    if (typeof (await response.json())?.enabled !== 'boolean') throw Error('Unexpected API response');
  } else if (!(await response.text()).includes(marker)) throw Error('Missing page component');
}
async function run([path, marker]) {
  const label = marker ? path : 'menu API';
  for (let i = 0; i < 3; i++) {
    try {
      await check(path, marker);
      console.log('OK', label);
      return;
    } catch (e) {
      if (i < 2) await new Promise(resolve => setTimeout(resolve, 4000));
      else {
        console.error('Unavailable', label, e.name, e.cause?.code || '');
        process.exitCode = 1;
      }
    }
  }
}
checks.push(['https://vppgtrbewgqigfinknex.supabase.co/rest/v1/rpc/rp_menu_features']);
Promise.all(checks.map(run));
