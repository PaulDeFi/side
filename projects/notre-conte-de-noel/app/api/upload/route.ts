export async function POST() {
  return Response.json({
    ok: true,
    detail:
      "Les photos restent sur l'appareil jusqu'à la commande. Stockage Supabase à brancher (voir sql/schema.sql). Rétention : 30 jours après la livraison.",
  });
}
