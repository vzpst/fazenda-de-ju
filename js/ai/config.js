/* Configuração da Tutora IA no navegador.
   ⚠️ Aqui vai SOMENTE o endereço público do servidor da tutora (tutor-proxy/).
   NUNCA coloque chaves de API neste arquivo: tudo que está no site é visível para qualquer pessoa.
   Como publicar o servidor: veja tutor-proxy/README.md. */
const TUTOR_CONFIG={
  // Ex.: 'https://fazenda-tutora.SEU-SUBDOMINIO.workers.dev'  (sem barra no final). Vazio = tutora desativada.
  endpoint:'',
  // Permite que quem mantém o site teste outro servidor pela própria tela da tutora (fica salvo só neste navegador).
  allowCustomEndpoint:true
};
