const REGRAS = "Você é o ajudante de um site para criar animações de Minecraft. Só tire dúvidas. Responda em português simples, no máximo 3 frases curtas, sem markdown. O editor tem quadros, controles por parte do corpo (incluindo Altura), Play e Salvar. No Bedrock o pack substitui a animação de andar ou agachar, sem cheats. O botão Baixar pack gera um .mcpack. Java ainda não é suportado.";

export default async (req) => {
  if (req.method !== "POST") {
    // Teste temporário: mostra o erro da API sem mostrar a chave
    const chave = process.env.INFERWAY_API_KEY;
    if (!chave) return new Response("Falta a variável INFERWAY_API_KEY neste deploy");
    const t = await fetch("https://api.inferway.ai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + chave },
      body: JSON.stringify({ model: "qwen/qwen4-35b-a3b-uncensored", messages: [{ role: "user", content: "oi" }] })
    });
    const corpo = (await t.text()).split(chave).join("***").slice(0, 600);
    return new Response("Status " + t.status + "\n" + corpo, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
  const { pergunta } = await req.json().catch(() => ({}));
  if (typeof pergunta !== "string" || !pergunta.trim()) return new Response("Sem pergunta", { status: 400 });
  const r = await fetch("https://api.inferway.ai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + process.env.INFERWAY_API_KEY },
    body: JSON.stringify({ model: "qwen/qwen4-35b-a3b-uncensored", messages: [{ role: "system", content: REGRAS }, { role: "user", content: pergunta.slice(0, 500) }] })
  });
  if (!r.ok) return new Response("Erro da API: " + r.status, { status: 502 });
  const d = await r.json();
  const texto = (d.choices?.[0]?.message?.content || "").trim();
  return Response.json({ texto: texto || "Não consegui responder." });
};
