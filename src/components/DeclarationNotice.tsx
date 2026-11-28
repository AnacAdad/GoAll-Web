import type { Place } from "../types";
export function DeclarationNotice({ place }: { place?: Place }) {
  return (
    <aside className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
      <p>
        Informações declaradas pelo responsável pelo estabelecimento. Não
        constituem certificação técnica de acessibilidade nem vistoria
        presencial.
      </p>
      {place && (
        <p className="mt-2">
          {!place.declarationAccepted
            ? "Registro anterior à confirmação de responsabilidade. A origem dos dados ainda precisa ser confirmada pelo responsável."
            : "Responsabilidade pelas informações confirmada no cadastro."}
        </p>
      )}
      {place && (
        <p className="mt-2">
          Última atualização:{" "}
          {place.updatedAt?.toDate
            ? place.updatedAt.toDate().toLocaleDateString("pt-BR")
            : "não informada"}
          .
        </p>
      )}
    </aside>
  );
}
