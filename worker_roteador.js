export default {
  async fetch(request) {
    const url = new URL(request.url);
    const ORIGEM = "https://brilhagoianiasocio.ruan-lobo.workers.dev";

    // intercepta apenas /brilhagoiania e subcaminhos
    if (url.pathname === "/brilhagoiania" || url.pathname.startsWith("/brilhagoiania/")) {
      let caminho = url.pathname.replace(/^\/brilhagoiania/, "");
      if (caminho === "") caminho = "/";
      const destino = ORIGEM + caminho + url.search;

      const resp = await fetch(destino, {
        method: request.method,
        headers: request.headers,
        body: (request.method !== "GET" && request.method !== "HEAD") ? request.body : undefined,
      });

      // e-mail autenticado pelo Cloudflare Access
      const email = request.headers.get("Cf-Access-Authenticated-User-Email") || "";

      const ct = resp.headers.get("content-type") || "";
      // injeta o e-mail apenas em páginas HTML
      if (ct.includes("text/html") && caminho === "/") {
        let html = await resp.text();
        const inject = `<script>window.ACCESS_EMAIL=${JSON.stringify(email)};</script>`;
        // insere logo após a abertura do <head>
        if (html.includes("<head>")) {
          html = html.replace("<head>", "<head>" + inject);
        } else {
          html = inject + html;
        }
        const novoHeaders = new Headers(resp.headers);
        novoHeaders.delete("content-length");
        return new Response(html, { status: resp.status, headers: novoHeaders });
      }

      return new Response(resp.body, resp);
    }

    return new Response("Not found", { status: 404 });
  }
};
