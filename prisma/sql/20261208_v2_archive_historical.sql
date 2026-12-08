-- Ibda3 OS V2: move historical prospects to the Archive (DATA change, reversible, nothing deleted).
-- Run AFTER 20261208_v2_simplify.sql. Only sets archived_at / archived_reason / archived_by_name.
-- Kept ACTIVE: any contact with a client, an offer, a contract, a meeting, a reply (status or recorded),
-- a status from Replied onwards, or added by hand since 2026-11-01.
-- Archive reason: AUTO_DISCOVERY for discovery/import sources, HISTORICAL_IMPORT for the rest.
--
-- Undo exactly this batch (restores every contact it archived, nothing else):
--   UPDATE prospects SET archived_at = NULL, archived_reason = NULL, archived_by_name = NULL
--   WHERE archived_by_name = 'V2 cleanup 2026-12-08';

BEGIN;

WITH keep AS (
  SELECT p.id FROM prospects p
  WHERE EXISTS (SELECT 1 FROM clients c WHERE c.prospect_id = p.id)
     OR EXISTS (SELECT 1 FROM client_projects x WHERE x.prospect_id = p.id)
     OR EXISTS (SELECT 1 FROM proposals x WHERE x.prospect_id = p.id)
     OR EXISTS (SELECT 1 FROM contracts x WHERE x.prospect_id = p.id)
     OR EXISTS (SELECT 1 FROM meetings x WHERE x.prospect_id = p.id)
     OR p.status IN ('REPONDU','MEETING','PROPOSAL_SENT','NEGOTIATION','CLIENT','CONVERTI')
     OR EXISTS (SELECT 1 FROM outreach_messages o WHERE o.prospect_id = p.id AND o.replied)
     OR EXISTS (SELECT 1 FROM prospect_activities a WHERE a.prospect_id = p.id
                AND a.action_type IN ('MARKED_REPLIED','STATUS_REPONDU','REPLY_REVIEWED','PROPOSAL_ACCEPTED'))
     OR (p.source = 'MANUAL' AND p.created_at >= '2026-11-01')
)
UPDATE prospects p
SET archived_at = now(),
    archived_reason = CASE WHEN p.source IN ('DISCOVERY_GOOGLE','DISCOVERY_OSM','IMPORT') THEN 'AUTO_DISCOVERY' ELSE 'HISTORICAL_IMPORT' END,
    archived_by_name = 'V2 cleanup 2026-12-08'
WHERE p.archived_at IS NULL
  AND p.id NOT IN (SELECT id FROM keep);

COMMIT;
