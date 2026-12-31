import fs from "node:fs";
const read = (p) => fs.readFileSync("dist/" + p, "utf8");
fs.writeFileSync(
  "Dead Sector.html",
  read("index.html")
    .replace(
      /<script [^>]*src="\/?([^"]+)"[^>]*><\/script>/,
      (_, p) =>
        '<script type="module">' +
        read(p).replaceAll("</script>", "<\\/script>") +
        "</script>",
    )
    .replace(
      /<link [^>]*href="\/?([^"]+\.css)"[^>]*>/,
      (_, p) => "<style>" + read(p) + "</style>",
    ),
);
