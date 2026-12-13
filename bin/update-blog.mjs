import fetch from 'isomorphic-fetch';
import { JSDOM } from 'jsdom';
import fs from 'fs';

const FILE = 'data/blog.json';

// Medium posts come from the feed; everything else (magazine articles, posts on
// other blogs) is added to data/blog.json by hand and must survive a refresh.
const isFromFeed = (item) => item.guid.startsWith('https://medium.com/');

const publication = (link) => (new URL(link).hostname === 'betterprogramming.pub' ? 'Better Programming' : 'Medium');

const updateBlog = async () => {
  const response = await fetch('https://api.rss2json.com/v1/api.json?rss_url=https://medium.com/feed/@uebelack');
  const json = await response.json();
  const feedItems = json.items.map((item) => {
    const dom = new JSDOM(item.description);
    const teaser = dom.window.document.querySelector('p')?.textContent;
    return {
      guid: item.guid,
      thumbnail: item.thumbnail,
      title: item.title,
      link: item.link,
      teaser,
      type: 'blog',
      publication: publication(item.link),
    };
  });
  const manualItems = JSON.parse(fs.readFileSync(FILE, 'utf8')).filter((item) => !isFromFeed(item));
  fs.writeFileSync(FILE, `${JSON.stringify([...manualItems, ...feedItems], null, 4)}\n`);
};

updateBlog();
