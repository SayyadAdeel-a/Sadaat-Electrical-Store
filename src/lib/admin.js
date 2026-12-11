export const ADMIN_ROUTES = ["/admin/login", "/admin/dashboard", "/admin/content", "/admin/media"];

export const isAdminRoute = (pathname) => ADMIN_ROUTES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
