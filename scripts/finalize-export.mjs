import { access, copyFile, cp, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';

// GitHub Pages serves /blog/ from blog/index.html. Vinext exports blog.html.
const root = new URL('../dist/client/', import.meta.url);
await access(new URL('blog.html', root));
await mkdir(new URL('blog/', root), { recursive: true });
await copyFile(new URL('blog.html', root), new URL('blog/index.html', root));
await copyFile(new URL('blog.rsc', root), new URL('blog/index.rsc', root));
console.log('Verified and packaged /blog/ for GitHub Pages');

const archive = new URL('../living-archive/dist/', import.meta.url);
const archiveAssets = new URL('living-archive/', root);
const archiveHtml = await readFile(new URL('index.html', archive), 'utf8');
const legacyBlogRedirect = `<script>
    const params = new URLSearchParams(window.location.search);
    if (params.get('tab') === 'edit' || ['post', 'project', 'q'].some((key) => params.has(key))) {
      window.location.replace('/blog/' + window.location.search + window.location.hash);
    }
  </script>`;

const head = /<head>/i;
if (!head.test(archiveHtml)) {
  throw new Error('The archive build has no <head> for the legacy blog redirect');
}

await mkdir(archiveAssets, { recursive: true });
const assetEntries = (await readdir(archive)).filter((entry) => entry !== 'index.html');
await Promise.all(assetEntries.map((entry) =>
  cp(new URL(entry, archive), new URL(entry, archiveAssets), { recursive: true }),
));
await writeFile(new URL('index.html', root), archiveHtml.replace(head, `<head>\n  ${legacyBlogRedirect}`));
console.log('Verified and packaged the living archive homepage for GitHub Pages');
