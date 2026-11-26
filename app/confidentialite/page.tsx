import Link from "next/link";

// DRAFT privacy notice. Review before inviting testers; this is not legal advice.
const CONTACT = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "[email de contact]";
const CONTROLLER = process.env.NEXT_PUBLIC_CONTROLLER_NAME ?? "[responsable du traitement]";

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-md p-4 pb-10 text-sm leading-relaxed">
      <Link href="/" className="text-neutral-500 underline">← Retour</Link>
      <h1 className="mt-4 mb-3 text-xl font-bold">Confidentialité</h1>
      <p className="mb-3">
        Flip ou pas est un test de 4 semaines. Responsable du traitement : {CONTROLLER}. Contact : {CONTACT}.
      </p>

      <h2 className="mt-4 mb-1 font-semibold">Données collectées</h2>
      <ul className="list-disc pl-5">
        <li>Ton adresse email (connexion).</li>
        <li>Les photos d&apos;articles que tu prends, l&apos;état choisi et le prix en boutique saisi.</li>
        <li>Les résultats d&apos;analyse (identification, estimation, verdict) et des mesures techniques (date, durée, coût estimé).</li>
        <li>Les articles que tu déclares achetés ou vendus (prix, plateforme, date).</li>
      </ul>

      <h2 className="mt-4 mb-1 font-semibold">Finalités</h2>
      <p>Fournir l&apos;estimation de revente, et mesurer l&apos;usage et la précision de l&apos;outil pour décider de la suite du projet.</p>

      <h2 className="mt-4 mb-1 font-semibold">Sous-traitants</h2>
      <ul className="list-disc pl-5">
        <li>Supabase : authentification, base de données, stockage des photos (région UE, Paris).</li>
        <li>Vercel : hébergement de l&apos;application (fonctions en région Paris).</li>
        <li>Google (API Gemini) : analyse des photos pour identifier l&apos;article.</li>
        <li>eBay (API Browse) : recherche d&apos;annonces comparables à partir d&apos;une description textuelle de l&apos;article. Aucune donnée personnelle n&apos;est envoyée à eBay.</li>
      </ul>
      <p className="mt-2">Certains de ces prestataires peuvent traiter des données hors de l&apos;UE, dans le cadre de leurs garanties contractuelles (clauses contractuelles types).</p>

      <h2 className="mt-4 mb-1 font-semibold">Conservation</h2>
      <p>6 mois maximum après la collecte, puis suppression.</p>

      <h2 className="mt-4 mb-1 font-semibold">Tes droits</h2>
      <p>
        Accès, rectification, suppression : écris à {CONTACT}. Suppression de ton compte et de tes données sur simple demande par email. Tu peux aussi saisir la CNIL (cnil.fr).
      </p>

      <h2 className="mt-4 mb-1 font-semibold">Photos</h2>
      <p>Cadre uniquement l&apos;article. Ne photographie pas de personnes.</p>
    </main>
  );
}
