const REGRAS = "Você é o ajudante de um site para criar animações de Minecraft. Só tire dúvidas. Responda em português simples, no máximo 3 frases curtas, sem markdown. O editor tem quadros, controles por parte do corpo (incluindo Altura), Play e Salvar. No Bedrock o pack substitui a animação de andar ou agachar, sem cheats. O botão Baixar pack gera um .mcpack. Java ainda não é suportado.";

export default async (req) => {
  if (req.method !== "POST") return new Response("Use POST", { status: 405 });
  const { pergunta } = await req.json().catch(() => ({}));
  if (typeof pergunta !== "string" || !pergunta.trim()) return new Response("Sem pergunta", { status: 400 });
  const r = await fetch("https://api.inferway.ai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + process.env.INFERWAY_API_KEY },
    body: JSON.stringify({ model: "inferway/mimo-v2.6-flash", messages: [{ role: "system", content: REGRAS }, { role: "user", content: pergunta.slice(0, 500) }] })
  });
  if (!r.ok) return new Response("Erro da API: " + r.status, { status: 502 });
  const d = await r.json();
  const texto = (d.choices?.[0]?.message?.content || "").trim();
  return Response.json({ texto: texto || "Não consegui responder." });
};
