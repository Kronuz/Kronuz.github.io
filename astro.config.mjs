// @ts-check

import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

import { blogMarkdown, kronuzBlog } from '@kronuz/starlight-core/lib/kronuzBlog.mjs';
import starlightBlog from 'starlight-blog';

import { DISCUSSIONS_ACCESS_KEY, DISCUSSIONS_BACKEND, DISCUSSIONS_GIPHY_KEY, DISCUSSIONS_STRIP_SUFFIX, SITE_DESCRIPTION, SITE_TITLE } from './src/consts';

const SITE = 'https://kronuz.com';
const SOCIAL = [
	{ icon: 'github', label: 'GitHub', href: 'https://github.com/Kronuz' },
	{ icon: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/kronuz/' },
	{ icon: 'x.com', label: 'X', href: 'https://twitter.com/germbravo' },
	{ icon: 'stackOverflow', label: 'Stack Overflow', href: 'https://stackoverflow.com/users/167522/kronuz' },
	{ icon: 'email', label: 'Email', href: 'mailto:german.mb@gmail.com' },
];
// Who the site belongs to, for search engines: one Person (the blog's post author points
// at the same /about/ page) tied to the profiles above, and the WebSite they publish.
const ENTITY = {
	'@context': 'https://schema.org',
	'@graph': [
		{
			'@type': 'WebSite',
			'@id': `${SITE}/#website`,
			url: `${SITE}/`,
			name: 'Kronuz',
			alternateName: SITE_TITLE,
			description: SITE_DESCRIPTION,
			publisher: { '@id': `${SITE}/#person` },
		},
		{
			'@type': 'Person',
			'@id': `${SITE}/#person`,
			name: 'Germán Méndez Bravo',
			alternateName: 'Kronuz',
			url: `${SITE}/about/`,
			image: 'https://github.com/Kronuz.png',
			jobTitle: 'Software Engineer',
			knowsAbout: ['Python', 'CPython', 'Lazy imports', 'PEP 810', 'C++', 'Search engines', 'Distributed systems'],
			sameAs: SOCIAL.filter((s) => s.href.startsWith('https://')).map((s) => s.href),
		},
	],
};

import { readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join, extname } from 'node:path';

// https://astro.build/config
export default defineConfig({
	// Canonical URL of the deployed GitHub Pages site.
	site: SITE,
	// The all-posts dashboard moved from /all/ to /blog/all/ (to sit beside the
	// projects dashboard at /projects/all/). Keep the old path working.
	redirects: { '/all': '/blog/all', '/blog/threadpool': '/blog/workpool' },
	// Let the Vite dev server accept requests coming through a tunnel (ngrok,
	// Cloudflare Tunnel, etc). Vite 7 blocks unknown Host headers by default and
	// replies "Blocked request. This host ... is not allowed"; `allowedHosts: true`
	// turns that check off. Dev-server only -- it has no effect on the build.
	vite: {
		server: {
			allowedHosts: true,
		},
	},
	// GFM tables, ANSI and D2 blocks, snippets, and external links in a new tab.
	markdown: blogMarkdown,
	integrations: [
	// Our own @astrojs/sitemap (Starlight would otherwise inject one with no
	// filter). The filter drops the private /all/ dashboards and the comments E2E
	// fixture; those pages are also noindex + pagefind:false + unlinked.
	sitemap({ filter: (page) => !/\/all\/?$/.test(page) && !/\/_testing\/?$/.test(page) }),
		starlight({
			title: SITE_TITLE,
			description: SITE_DESCRIPTION,
			logo: {
				src: './src/assets/logo.svg',
				alt: 'Kronuz',
			},
			// Icons come from src/assets/logo.svg via `npm run icons`: the SVG for any
			// DPR, the ICO as fallback (sizes=32x32 lets Chrome prefer the SVG), and
			// opaque tiles for iOS and Android, which flatten transparency onto white.
			favicon: '/favicon.svg',
			head: [
				{ tag: 'link', attrs: { rel: 'icon', href: '/favicon.ico', sizes: '32x32' } },
				{ tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' } },
				{ tag: 'link', attrs: { rel: 'apple-touch-icon', sizes: '167x167', href: '/apple-touch-icon-167.png' } },
				{ tag: 'link', attrs: { rel: 'apple-touch-icon', sizes: '152x152', href: '/apple-touch-icon-152.png' } },
				{ tag: 'link', attrs: { rel: 'manifest', href: '/manifest.webmanifest' } },
				{ tag: 'script', attrs: { type: 'application/ld+json' }, content: JSON.stringify(ENTITY) },
			],
			social: SOCIAL,
			// The blog engine lives in @kronuz/starlight-core: its components, pages, menu,
			// Markdown setup, route middleware, and starlight-blog itself. This site adds its
			// comments backend and author.
			plugins: kronuzBlog({
				starlightBlog,
				discussions: {
					backend: DISCUSSIONS_BACKEND,
					accessKey: DISCUSSIONS_ACCESS_KEY,
					stripSuffix: DISCUSSIONS_STRIP_SUFFIX,
					giphyKey: DISCUSSIONS_GIPHY_KEY,
				},
				blog: {
					authors: {
						kronuz: {
							name: 'Germán Méndez Bravo',
							title: 'Software Overengineer · Systems & Infrastructure',
							url: `${SITE}/about/`,
							picture: 'https://github.com/Kronuz.png',
						},
					},
				},
			}),
			components: {
				SiteTitle: './src/components/SiteTitle.astro',
				SocialIcons: './src/components/SocialIcons.astro',
			},
			// "Edit source" points to the GitHub web editor (baseUrl + the page's source
			// path), rendered next to the title.
			editLink: {
				baseUrl: 'https://github.com/Kronuz/Kronuz.github.io/edit/master/',
			},
		}),
		// Brand the host as SITE_TITLE ("Kronuz.com") in the built output's *visible*
		// URLs (nav and body hrefs). Astro lowercases the host of every
		// generated absolute URL (new URL() normalizes it), so `site` can't carry the capital
		// K; hosts are case-insensitive, so we rewrite it in the built files.
		// BUT machine-read URLs must stay on the canonical lowercase host: the RSS feed +
		// sitemap (.xml, skipped entirely) and, in HTML, the feed-autodiscovery <link>, <link
		// rel=canonical>, and og:url/twitter:url meta. A mixed-case host there gets rejected by
		// case-sensitive feed readers / TLS host checks (Reeder "couldn't find a feed") or
		// de-duplicated wrong by crawlers. Matching only "//" + the lowercase host is deliberate.
		{
			name: 'kz-brand-host-case',
			hooks: {
				'astro:build:done': async ({ dir, logger }) => {
					// .xml (feed + sitemap) and robots.txt are never branded; HTML is branded, then the machine
					// tags below are restored to the lowercase host.
					const exts = new Set(['.html', '.txt', '.js', '.css', '.json']);
					const needle = `//${SITE_TITLE.toLowerCase()}`;
					const branded = `//${SITE_TITLE}`;
					const machineTag =
						/<(?:link|meta)\b[^>]*(?:\brel=["']?(?:canonical|alternate)["']?|type=["']application\/(?:rss|atom)\+xml["']|(?:property|name)=["'](?:og:url|twitter:url)["'])[^>]*>/gi;
					let files = 0;
					const walk = async (d) => {
						for (const ent of await readdir(d, { withFileTypes: true })) {
							const p = join(d, ent.name);
							if (ent.isDirectory()) {
								await walk(p);
							} else if (exts.has(extname(ent.name)) && ent.name !== 'robots.txt') {
								const s = await readFile(p, 'utf8');
								if (!s.includes(needle)) continue;
								let out = s.replaceAll(needle, branded);
								if (extname(ent.name) === '.html') {
									// Keep feed-autodiscovery, canonical, and social URLs on the
									// canonical lowercase host so readers/crawlers accept them.
									out = out.replace(machineTag, (tag) => tag.replaceAll(branded, needle));
									// Structured data is machine-read too.
									out = out.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, (block) => block.replaceAll(branded, needle));
								}
								await writeFile(p, out);
								files++;
							}
						}
					};
					await walk(fileURLToPath(dir));
					logger.info(`Branded host casing to ${SITE_TITLE} in ${files} file(s).`);
				},
			},
		},
	],
});
