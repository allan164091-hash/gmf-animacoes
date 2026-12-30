const REGRAS = "Você é o ajudante de um site para criar animações de Minecraft. Só tire dúvidas sobre o site e Minecraft. Responda em português simples, sem palavrão, no máximo 3 frases curtas, sem markdown. O pack substitui a animação de andar ou agachar, sem cheats. O botão Baixar pack gera um .mcpack. Java ainda não é suportado.";

export default async (req) => {
  if (req.method !== "POST") return new Response("Use POST", { status: 405 });
  const { pergunta } = await req.json().catch(() => ({}));
  if (typeof pergunta !== "string" || !pergunta.trim()) return new Response("Sem pergunta", { status: 400 });
  const r = await fetch("https://api.inferway.ai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + process.env.INFERWAY_API_KEY },
    body: JSON.stringify({
      model: "qwen/qwen4-35b-a3b-uncensored",
      messages: [{ role: "system", content: REGRAS }, { role: "user", content: pergunta.slice(0, 500) }]
    })
  });
  if (!r.ok) {
    const erro = await r.text();
    console.log(r.status, erro);
    return Response.json({ texto: "Erro " + r.status + " da API: " + (erro.match(/"message":"([^"]{0,150})/)?.[1] || "sem detalhes") });
  }
  const d = await r.json();
  return Response.json({ texto: (d.choices?.[0]?.message?.content || "").trim() || "Não consegui responder." });
};
