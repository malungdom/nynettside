import { defineCollection, reference } from "astro:content";
import { file, glob } from "astro/loaders";

const fraasegner = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/fraasegner" }),
});

const artiklar = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/artiklar" }),
});

const hendingar = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/hendingar" }),
});

const lokallag = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/lokallag" }),
});

const songar = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/songar" }),
});

const krambuvarer = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/krambua" }),
});

// Material from the old site (nynorsk.no/nmu, 1989–2011): programmes, events,
// campaigns and texts. Each file is one page at /arkiv/<filename>.
const arkiv = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/arkiv" }),
});

// The nynorsk.no news feed (Blogger, 2003–2010): one JSON array, one item per
// post with id (Blogger post id), date, title, forfattar, lenkje and html.
// Shown month by month at /arkiv/nyhende/<år>/<månad>.
const nyhende = defineCollection({
  loader: file("src/content/nyhende/nyhende.json"),
});

export const collections = {
  fraasegner,
  artiklar,
  hendingar,
  lokallag,
  songar,
  krambuvarer,
  arkiv,
  nyhende,
};

