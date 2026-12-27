/** Admin sections shown as tabs: switching between them skips the page transition. */
export const ADMIN_TABS = ['/admin', '/admin/categorias', '/admin/certificados', '/admin/mensagens'];

const path = (url: string) => url.split(/[?#]/)[0];

export const adminTabIndex = (url: string) => ADMIN_TABS.indexOf(path(url));

export const isAdminTabSwitch = (from: string, to: string) =>
  adminTabIndex(from) >= 0 && adminTabIndex(to) >= 0;
