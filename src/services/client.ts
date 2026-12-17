import { createServices } from '@/services';
import { browserHttp } from '@/lib/http/browser';
/** Browser-side services (used by hooks). */
export const api = createServices(browserHttp);
console.log('API BASE URL:', browserHttp.defaults.baseURL);