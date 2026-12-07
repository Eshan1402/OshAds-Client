/** Footer links, shared by the app's footer and the server-rendered HTML (server/seo.ts) so crawlers see the same links. */
export const footerColumns: Array<[string, Array<[string, string]>]> = [
  ['For users', [['/explore', 'Explore apps'], ['/categories', 'Categories'], ['/games', 'Free games'], ['/rewards', 'Rewards'], ['/blog', 'Blog']]],
  ['For brands', [['/brands', 'Grow your app'], ['/brands#services', 'Services'], ['/brands#how', 'How it works'], ['/brands#contact', 'Contact us']]],
  ['Company', [['/about', 'About OshAds'], ['/about#trust', 'How we review apps'], ['/contact', 'Contact'], ['/login', 'Manager login']]],
]

export const legalLinks: Array<[string, string]> = [['/privacy', 'Privacy'], ['/terms', 'Terms'], ['/disclosure', 'How we make money']]
