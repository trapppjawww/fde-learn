import createMDX from "@next/mdx";

/** Static export only: `next build` writes plain files to out/. No server, no deploy. */
const nextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  poweredByHeader: false,
};

const withMDX = createMDX({
  options: {
    // string form so it works with Turbopack
    remarkPlugins: [["remark-gfm", {}]],
  },
});

export default withMDX(nextConfig);
