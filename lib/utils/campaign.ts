import { db } from "@/lib/db/client";

export async function getCampaignName(
  assistantId: string | null,
): Promise<string | null> {
  if (!assistantId) {
    return null;
  }

  try {
    const result = await db.query<{ campaign_name: string }>(
      `SELECT campaign_name FROM campaign_mappings WHERE assistant_id = $1`,
      [assistantId],
    );

    if (result.rows.length === 0) {
      return null;
    }

    return result.rows[0].campaign_name;
  } catch (error) {
    console.error("Error fetching campaign name:", error);
    return null;
  }
}

export async function setCampaignName(
  assistantId: string,
  campaignName: string,
): Promise<void> {
  try {
    await db.query(
      `INSERT INTO campaign_mappings (assistant_id, campaign_name)
       VALUES ($1, $2)
       ON CONFLICT (assistant_id) 
       DO UPDATE SET campaign_name = $2, updated_at = now()`,
      [assistantId, campaignName],
    );
  } catch (error) {
    console.error("Error setting campaign name:", error);
    throw error;
  }
}

