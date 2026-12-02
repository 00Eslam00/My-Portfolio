import { useEffect } from "react";

const SITE_TITLE = "Eslam Amin Mostafa | Software Engineer, Backend & Full-Stack";
const SITE_DESCRIPTION =
  "Portfolio of Eslam Amin Mostafa, a software engineer in Giza, Egypt. Backend and full-stack work with ASP.NET Core, Clean Architecture, CQRS, SQL Server, SignalR and React.";

export function useDocumentMeta(title?: string, description?: string) {
  useEffect(() => {
    document.title = title ? `${title} | Eslam Amin Mostafa` : SITE_TITLE;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", description ?? SITE_DESCRIPTION);
  }, [title, description]);
}
