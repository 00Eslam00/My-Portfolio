import googleGenerativeAi from "@/assets/certificates/google-generative-ai.webp";
import itiDotnet from "@/assets/certificates/iti-dotnet.webp";
import mrRoadEomJuly from "@/assets/certificates/mr-road-eom-july-2024.webp";
import mrRoadEomOctober from "@/assets/certificates/mr-road-eom-october-2024.webp";
import mrRoadInternship from "@/assets/certificates/mr-road-internship.webp";

export interface Certificate {
  title: string;
  issuer: string;
  /** As printed on the certificate. */
  date: string;
  /** One line on what it covers. */
  detail?: string;
  image: string;
  imageAlt: string;
}

/**
 * Sourced from the certificates themselves (D:\Work\CVs and the Mr. Road internship folder).
 * Newest first. To add one, put its image in src/assets/certificates/ and add an entry here.
 */
export const certificates: Certificate[] = [
  {
    title: "Introduction to Generative AI",
    issuer: "Google Cloud",
    date: "Dec 2026",
    detail: "Completion badge",
    image: googleGenerativeAi,
    imageAlt: "Google Cloud completion badge for Introduction to Generative AI, awarded to Eslam Amin",
  },
  {
    title: "Employee of the Month, October 2024",
    issuer: "Mr. Road · Kraken for Software Solutions",
    date: "Oct 2024",
    detail: "Back-End Developer, for the quality of work during the month",
    image: mrRoadEomOctober,
    imageAlt: "Mr. Road Employee of the Month certificate for October 2024, awarded to Eslam Amin",
  },
  {
    title: "Back-End Developer, Internship Program",
    issuer: "Mr. Road · Kraken for Software Solutions",
    date: "Jul to Sep 2024",
    detail: "Recognised for exemplary performance in the internship program",
    image: mrRoadInternship,
    imageAlt: "Mr. Road internship program certificate awarded to Eslam Amin as a Back-End Developer",
  },
  {
    title: "Employee of the Month, July 2024",
    issuer: "Mr. Road",
    date: "Jul 2024",
    detail: "Backend Developer, for the quality of work during the month",
    image: mrRoadEomJuly,
    imageAlt: "Mr. Road Employee of the Month certificate for July 2024, awarded to Eslam Amin",
  },
  {
    title: "Web Development using .NET",
    issuer: "Information Technology Institute (ITI)",
    date: "Jul to Aug 2023",
    detail: "126 hours: C#, ASP.NET MVC, SQL Server, Entity Framework",
    image: itiDotnet,
    imageAlt: "ITI certificate for the course Web Development using .NET, 126 hours",
  },
];
