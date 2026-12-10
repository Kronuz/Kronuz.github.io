// @ts-check

import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import starlightBlog from 'starlight-blog';
import remarkGfm from 'remark-gfm';
import rehypeExternalLinks from 'rehype-external-links';
import remarkAnsi from '@kronuz/starlight-core/plugins/remark-ansi.mjs';
import remarkD2 from '@kronuz/starlight-core/plugins/remark-d2.mjs';
import remarkSnippet from '@kronuz/starlight-core/plugins/remark-snippet.mjs';
import remarkSnippetLink from '@kronuz/starlight-core/plugins/remark-snippet-link.mjs';
import remarkSoftBlogLinks from '@kronuz/starlight-core/plugins/remark-soft-blog-links.mjs';
import { restLangs } from '@kronuz/starlight-core/plugins/rest-lang.mjs';
import { pluginRestCurl } from '@kronuz/starlight-core/plugins/ec-rest-curl.mjs';
import { kronuzDark, kronuzLight } from '@kronuz/starlight-core/styles/themes.mjs';

import { BLOG_POST_COUNT, RECENT_POST_COUNT, SITE_DESCRIPTION, SITE_TITLE } from './src/consts';
import { sidebarConfig } from './src/lib/sidebar.mjs';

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
		plugins: [
			// Route starlight-blog's PrevNextLinks.astro (the "Older/Newer posts" list pager
			// on /blog/, and the built-in per-post footer pager) to our own override, so it
			// renders the same .pagination-links > a[rel] structure as every other pager on
			// the site instead of a Starlight LinkCard. The import is relative inside the
			// dependency, so match it by specifier + importer here (no bare-specifier alias).
			{
				name: 'kz-override-prevnextlinks',
				enforce: 'pre',
				resolveId(source, importer) {
					if (importer && importer.includes('starlight-blog') && /\/PrevNextLinks\.astro$/.test(source)) {
						return fileURLToPath(new URL('./src/overrides/PrevNextLinks.astro', import.meta.url));
					}
					return null;
				},
			},
		],
	},
	// GFM tables in .mdx, and external links (http/https) open in a new tab.
	// Internal relative links (/blog/...) and mailto are left alone.
	markdown: {
		remarkPlugins: [remarkGfm, remarkAnsi, remarkD2, remarkSnippet, remarkSnippetLink, remarkSoftBlogLinks],
		rehypePlugins: [
			[
				rehypeExternalLinks,
				{ target: '_blank', rel: ['noopener', 'noreferrer'], protocols: ['http', 'https'] },
			],
		],
	},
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
			customCss: ['@kronuz/starlight-core/styles/blog.css', '@kronuz/starlight-core/styles/footer.css'],
			// Code blocks use the Kronuz theme (dark + a light variant in the
			// same spirit), generated by scripts/build-kronuz-themes.mjs.
			expressiveCode: {
				themes: [kronuzDark, kronuzLight],
				// Staged goody (shared with the Xapiand docs): a ```rest fence highlights
				// like http, and its copy button yields a runnable curl. No rest fences in
				// the blog yet; pluginRestCurl({ host }) sets the curl base URL when there are.
				shiki: { langs: restLangs },
				plugins: [pluginRestCurl()],
			},
			social: SOCIAL,
			plugins: [
				starlightBlog({
					title: 'Blog',
					// We own the header nav (Blog + Projects) via our ThemeSelect
					// override, so disable the plugin's built-in single "Blog" link.
					navigation: 'none',
					// Sidebar "Recent posts" size and /blog/ index page size. Kept in
					// src/consts.ts so the sidebar "View more" link can compute the page
					// that continues after the recent list.
					recentPostCount: RECENT_POST_COUNT,
					postCount: BLOG_POST_COUNT,
					authors: {
						kronuz: {
							name: 'Germán Méndez Bravo',
							title: 'Software Engineer · Python & Systems Infra',
							url: `${SITE}/about/`,
							picture: 'https://github.com/Kronuz.png',
						},
					},
				}),
				// starlight-blog auto-adds an RSS icon to the social links whenever a
				// feed exists. We surface RSS in the header nav and the post CTA
				// instead, so strip it from the social row here. The feed itself and
				// its <link rel="alternate"> head tag stay (rss remains enabled).
				{
					name: 'kz-drop-rss-social',
					hooks: {
						'config:setup'({ config, updateConfig }) {
							updateConfig({
								social: (config.social ?? []).filter((s) => s.icon !== 'rss'),
							});
						},
					},
				},
			],
			// One authoritative menu, defined in src/lib/sidebar.mjs and rendered on
			// every page by the Sidebar override below. This config copy drives the
			// route-derived bits (e.g. pagination) on docs-style pages.
			sidebar: sidebarConfig(),
			// Drop the empty right "On this page" column on heading-less pages (blog
			// index, tag/author lists, project landings) so the blog and projects
			// spaces behave the same. See src/starlightRouteData.ts.
			routeMiddleware: './src/starlightRouteData.ts',
			// "Edit source" points to the GitHub web editor (baseUrl + the page's source
			// path), rendered next to the title by src/components/PageTitle.astro.
			editLink: {
				baseUrl: 'https://github.com/Kronuz/Kronuz.github.io/edit/master/',
			},
			components: {
				// Starlight's head plus the anonymous page-view beacon.
				Head: './src/components/Head.astro',
				PageTitle: './src/components/PageTitle.astro',
				// The edit affordance lives next to the title; suppress Starlight's footer one.
				EditLink: '@kronuz/starlight-core/components/BlogEditLink.astro',
				MarkdownContent: './src/components/MarkdownContent.astro',
				TableOfContents: '@kronuz/starlight-core/components/TableOfContents.astro',
				Footer: '@kronuz/starlight-core/components/Footer.astro',
				SiteTitle: './src/components/SiteTitle.astro',
				ThemeSelect: '@kronuz/starlight-core/components/BlogThemeSelect.astro',
				Search: '@kronuz/starlight-core/components/Search.astro',
				Sidebar: './src/components/Sidebar.astro',
				SocialIcons: './src/components/SocialIcons.astro',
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
