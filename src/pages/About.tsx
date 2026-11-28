import { Navbar } from "../components/Navbar";
export function About() {
  return (
    <>
      <Navbar />
      <main
        id="conteudo"
        tabIndex={-1}
        className="max-w-3xl mx-auto p-6 space-y-6"
      >
        <h1 className="text-3xl font-bold">Sobre o GoAll</h1>
        <p>
          O GoAll é um protótipo acadêmico para consulta pública de informações
          sobre recursos de acessibilidade de estabelecimentos. Seu objetivo é
          apoiar o planejamento das pessoas com deficiência antes do
          deslocamento.
        </p>
        <p>
          A consulta é gratuita e não exige conta. Os responsáveis pelos
          estabelecimentos utilizam uma área autenticada para cadastrar e
          atualizar os próprios registros.
        </p>
        <p>
          As informações são autodeclaradas. A plataforma não realiza
          certificação técnica ou vistoria presencial e o cadastro não comprova
          a acessibilidade integral do espaço.
        </p>
      </main>
    </>
  );
}
