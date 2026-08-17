function seed(db) {
  const orgCount = db.prepare('SELECT COUNT(*) as c FROM organizations').get().c;
  if (orgCount > 0) return; // already seeded

  // Orgs
  const org1 = db.prepare(`INSERT INTO organizations (name, slug, plan) VALUES (?, ?, ?)`).run('Auction House A', 'auction-house-a', 'professional').lastInsertRowid;
  const org2 = db.prepare(`INSERT INTO organizations (name, slug, plan) VALUES (?, ?, ?)`).run('Dealer Group B', 'dealer-group-b', 'standard').lastInsertRowid;

  // Users org1
  const u1 = db.prepare(`INSERT INTO users (org_id, name, email, role) VALUES (?, ?, ?, ?)`).run(org1, 'Sandra Kowalski', 'sandra@auctionhousea.com', 'admin').lastInsertRowid;
  const u2 = db.prepare(`INSERT INTO users (org_id, name, email, role) VALUES (?, ?, ?, ?)`).run(org1, 'James Merritt', 'james@auctionhousea.com', 'adjuster').lastInsertRowid;
  const u3 = db.prepare(`INSERT INTO users (org_id, name, email, role) VALUES (?, ?, ?, ?)`).run(org1, 'Priya Nair', 'priya@auctionhousea.com', 'adjuster').lastInsertRowid;

  // Users org2
  const u4 = db.prepare(`INSERT INTO users (org_id, name, email, role) VALUES (?, ?, ?, ?)`).run(org2, 'Carlos Vega', 'carlos@dealergroupb.com', 'admin').lastInsertRowid;
  const u5 = db.prepare(`INSERT INTO users (org_id, name, email, role) VALUES (?, ?, ?, ?)`).run(org2, 'Michelle Torres', 'michelle@dealergroupb.com', 'adjuster').lastInsertRowid;

  const now = new Date();
  function daysAgo(n) {
    const d = new Date(now); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10);
  }
  function daysFromNow(n) {
    const d = new Date(now); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10);
  }

  const insertCase = db.prepare(`
    INSERT INTO cases (org_id, case_number, vin, year, make, model, auction_name, buyer_name, seller_name, claim_type, status, deadline, assigned_to, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  // Org1 cases
  const casesOrg1 = [
    [org1, 'ARB-2024-0001', '1HGBH41JXMN109186', 2022, 'Honda', 'Accord', 'Manheim Atlanta', 'Robert Chen', 'First Auto LLC', 'Mechanical Defect', 'Pending Decision', daysFromNow(-2), u2, daysAgo(14), daysAgo(3)],
    [org1, 'ARB-2024-0002', '2T1BURHE0JC040732', 2018, 'Toyota', 'Corolla', 'ADESA Boston', 'Sunrise Motors', 'CarMax Wholesale', 'Undisclosed Damage', 'Under Review', daysFromNow(5), u3, daysAgo(10), daysAgo(2)],
    [org1, 'ARB-2024-0003', '3VWFE21C04M000001', 2020, 'Volkswagen', 'Jetta', 'Copart Dallas', 'Victory Auto Group', 'TrueCar Partners', 'Title/Ownership Dispute', 'New', daysFromNow(10), u2, daysAgo(3), daysAgo(3)],
    [org1, 'ARB-2024-0004', '1FA6P8CF5H5295534', 2017, 'Ford', 'Mustang', 'Manheim Atlanta', 'Speed Kings Inc', 'Prestige Auto Brokers', 'Odometer Rollback', 'Resolved', daysAgo(5), u3, daysAgo(30), daysAgo(5)],
    [org1, 'ARB-2024-0005', '5NPE24AFXFH152636', 2015, 'Hyundai', 'Sonata', 'Insurance Auto Auctions', 'Metro Fleet Services', 'All State Liquidators', 'Flood/Salvage History', 'Denied', daysAgo(3), u2, daysAgo(25), daysAgo(3)],
    [org1, 'ARB-2024-0006', 'WBAJB9C52JB281744', 2018, 'BMW', '5 Series', 'ADESA Philadelphia', 'Luxury Rides LLC', 'European Auto Exchange', 'Mechanical Defect', 'Under Review', daysFromNow(3), u3, daysAgo(7), daysAgo(1)],
    [org1, 'ARB-2024-0007', '1N4AL3AP7EC186217', 2019, 'Nissan', 'Altima', 'Manheim Dallas', 'Lakeside Motors', 'Nationwide Auto Sales', 'Misrepresentation', 'New', daysFromNow(8), u2, daysAgo(2), daysAgo(2)],
    [org1, 'ARB-2024-0008', 'JM1BL1SF4A1239873', 2016, 'Mazda', 'CX-5', 'ADESA Boston', 'Horizon Auto Group', 'Wholesale Direct LLC', 'Undisclosed Damage', 'Pending Decision', daysFromNow(1), u3, daysAgo(18), daysAgo(4)],
    [org1, 'ARB-2024-0009', '3GCPCREC7EG291010', 2020, 'Chevrolet', 'Silverado', 'Copart Chicago', 'Truck Masters LLC', 'Fleet Solutions Inc', 'Mechanical Defect', 'New', daysFromNow(12), null, daysAgo(1), daysAgo(1)],
    [org1, 'ARB-2024-0010', '2HGFG3B52FH528793', 2021, 'Honda', 'Civic', 'Manheim Miami', 'Quick Flip Auto', 'Southern Auto Remarketing', 'Title/Ownership Dispute', 'Resolved', daysAgo(10), u2, daysAgo(40), daysAgo(10)],
  ];

  // Org2 cases
  const casesOrg2 = [
    [org2, 'ARB-2024-1001', '4T1BF1FK3GU239425', 2016, 'Toyota', 'Camry', 'ADESA Seattle', 'Pacific Auto Imports', 'Northwest Fleet Group', 'Mechanical Defect', 'Under Review', daysFromNow(4), u5, daysAgo(8), daysAgo(2)],
    [org2, 'ARB-2024-1002', '1C4RJFBG5GC405060', 2019, 'Jeep', 'Grand Cherokee', 'Manheim Seattle', 'Mountain State Motors', 'Rocky Mountain Auctions', 'Undisclosed Damage', 'Pending Decision', daysFromNow(2), u5, daysAgo(15), daysAgo(3)],
    [org2, 'ARB-2024-1003', 'WVWZZZ3CZDE234567', 2020, 'Volkswagen', 'Passat', 'Copart Portland', 'Green Valley Auto', 'Pacific Rim Dealers', 'Misrepresentation', 'New', daysFromNow(7), u5, daysAgo(4), daysAgo(4)],
    [org2, 'ARB-2024-1004', '5YJSA1E42MF400123', 2021, 'Tesla', 'Model S', 'ADESA Las Vegas', 'EV Direct LLC', 'Premium Auto Exchange', 'Title/Ownership Dispute', 'Resolved', daysAgo(7), u5, daysAgo(35), daysAgo(7)],
    [org2, 'ARB-2024-1005', '1GYS4BKJ9GR296158', 2017, 'Cadillac', 'Escalade', 'Manheim Phoenix', 'Desert Luxury Motors', 'Southwest Auto Group', 'Odometer Rollback', 'Denied', daysAgo(2), u4, daysAgo(28), daysAgo(2)],
    [org2, 'ARB-2024-1006', '3MW5R7J00L8B15432', 2020, 'BMW', '3 Series', 'ADESA Denver', 'Mile High Auto Brokers', 'Rocky Road Remarketing', 'Flood/Salvage History', 'Under Review', daysFromNow(6), u5, daysAgo(9), daysAgo(1)],
    [org2, 'ARB-2024-1007', '2B3KA53H26H352091', 2022, 'Dodge', 'Challenger', 'Copart Las Vegas', 'Muscle Car Heaven', 'Classic Iron Auctions', 'Mechanical Defect', 'New', daysFromNow(9), null, daysAgo(2), daysAgo(2)],
    [org2, 'ARB-2024-1008', 'YV1CZ722461240984', 2018, 'Volvo', 'XC90', 'Manheim Denver', 'Scandinavian Auto LLC', 'Nordic Motors Group', 'Undisclosed Damage', 'Pending Decision', daysFromNow(-1), u5, daysAgo(20), daysAgo(5)],
  ];

  const insertNote = db.prepare(`INSERT INTO notes (case_id, author_id, body, is_internal, created_at) VALUES (?, ?, ?, ?, ?)`);
  const insertAttachment = db.prepare(`INSERT INTO attachments (case_id, filename, mime_type, size_bytes, url, created_at) VALUES (?, ?, ?, ?, ?, ?)`);
  const insertAudit = db.prepare(`INSERT INTO audit_log (case_id, user_id, action, from_status, to_status, created_at) VALUES (?, ?, ?, ?, ?, ?)`);

  function seedCases(cases, users) {
    for (const c of cases) {
      const caseId = insertCase.run(...c).lastInsertRowid;
      const [, caseNumber, , , , , , buyerName, , , status] = c;
      const assignedUser = c[12] || users[0];
      const createdAt = c[13];

      // Audit: always log creation
      insertAudit.run(caseId, assignedUser, 'Case Created', null, 'New', createdAt);

      if (status === 'Under Review' || status === 'Pending Decision' || status === 'Resolved' || status === 'Denied') {
        insertAudit.run(caseId, assignedUser, 'Status Changed', 'New', 'Under Review', createdAt);
        insertNote.run(caseId, assignedUser, `Initial review started. Requested documentation from ${buyerName}. Awaiting vehicle inspection report.`, 0, createdAt);
        insertAttachment.run(caseId, 'buyer_claim_form.pdf', 'application/pdf', 245000, `/files/${caseId}/buyer_claim_form.pdf`, createdAt);
      }
      if (status === 'Pending Decision' || status === 'Resolved' || status === 'Denied') {
        const d2 = new Date(createdAt); d2.setDate(d2.getDate() + 5);
        insertAudit.run(caseId, assignedUser, 'Status Changed', 'Under Review', 'Pending Decision', d2.toISOString().slice(0, 10));
        insertNote.run(caseId, assignedUser, `Vehicle inspection completed. Report shows discrepancies consistent with the claim. Escalating to arbitration committee for final decision.`, 1, d2.toISOString().slice(0, 10));
        insertAttachment.run(caseId, 'inspection_report.pdf', 'application/pdf', 1820000, `/files/${caseId}/inspection_report.pdf`, d2.toISOString().slice(0, 10));
        insertAttachment.run(caseId, 'photos_evidence.zip', 'application/zip', 8540000, `/files/${caseId}/photos_evidence.zip`, d2.toISOString().slice(0, 10));
      }
      if (status === 'Resolved') {
        const d3 = new Date(createdAt); d3.setDate(d3.getDate() + 10);
        insertAudit.run(caseId, assignedUser, 'Status Changed', 'Pending Decision', 'Resolved', d3.toISOString().slice(0, 10));
        insertNote.run(caseId, assignedUser, `Arbitration committee ruled in favor of buyer. Seller to reimburse repair costs of $2,400. Case closed.`, 0, d3.toISOString().slice(0, 10));
      }
      if (status === 'Denied') {
        const d3 = new Date(createdAt); d3.setDate(d3.getDate() + 10);
        insertAudit.run(caseId, assignedUser, 'Status Changed', 'Pending Decision', 'Denied', d3.toISOString().slice(0, 10));
        insertNote.run(caseId, assignedUser, `Claim denied. Inspection findings did not substantiate the buyer's claim. Vehicle condition consistent with disclosed information at time of sale.`, 0, d3.toISOString().slice(0, 10));
      }

      // Always add at least one note if none added yet
      if (status === 'New') {
        insertNote.run(caseId, assignedUser, `Case received and logged. Preliminary review scheduled. Buyer has been notified of case number ${caseNumber}.`, 0, createdAt);
      }
    }
  }

  seedCases(casesOrg1, [u1, u2, u3]);
  seedCases(casesOrg2, [u4, u5]);

  console.log('[seed] Database seeded with demo data.');
}

module.exports = { seed };
