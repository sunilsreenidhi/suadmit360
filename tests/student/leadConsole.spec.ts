import { test, expect } from '@playwright/test';
import { LeadConsolePage } from '../../pages/student/LeadConsolePage';
import {AdminLoginPage} from '../../pages/student/AdminLoginPage';
import {AdminSidebarPage} from '../../pages/student/AdminSidebarPage';

test.describe('Lead Console Functional Suite', () => {
  let leadConsole: LeadConsolePage;
    let adminLogin: AdminLoginPage;
    let adminSidebar: AdminSidebarPage;

  test.beforeEach(async ({ page }) => {
    adminLogin = new AdminLoginPage(page);
    leadConsole = new LeadConsolePage(page);
    adminSidebar = new AdminSidebarPage(page);
    await adminLogin.adminLogin('admin@yopmail.com', 'Sree@12345');
    await adminSidebar.goToLeadConsole();
  });

  test('TC-01: Verify breadcrumb navigation and academic year badge', async () => {
    await expect(leadConsole.breadcrumbNav).toBeVisible();
    await expect(leadConsole.dashboardBreadcrumbLink).toBeVisible();
    await expect(leadConsole.leadsBreadcrumbLink).toHaveAttribute('href', '/lead');
    await expect(leadConsole.breadcrumbNav.getByText('Lead Console')).toBeVisible();
    await expect(leadConsole.academicYearBadge).toHaveText('Academic Year : 2026-27');
  });

  test('TC-02: Verify KPI summary cards display valid numeric counts', async () => {
    const cards = ['Total', 'Verified', 'Cold', 'Warm', 'Hot'] as const;

    for (const card of cards) {
      const count = await leadConsole.getSummaryCardCount(card);
      expect(count, `${card} count should be a valid number`).toBeGreaterThanOrEqual(0);
    }
  });

  test('TC-03: Verify lead row details, phone verification badge, and stage chips', async () => {
    const lead = await leadConsole.getRowData('ENQ/SU/2026/000256');

    expect(lead.name).toBe('Rohan');
    expect(lead.enquiryId).toBe('ENQ/SU/2026/000256');
    expect(lead.email).toBe('student1795358502113@yopmail.com');
    expect(lead.phone).toBe('xxxxxx7034');
    expect(lead.isPhoneVerified).toBe(true);
    expect(lead.location).toContain('Hyderabad');
    expect(lead.program).toBe('UG-BTECH-ET');
    expect(lead.specialization).toBe('Computer Science Engineering');
    expect(lead.source).toBe('Organic');
    expect(lead.type).toBe('Hot');
    expect(lead.stage).toBe('Follow-up');
    expect(lead.subStage).toBe('Contact After Boards');
    expect(lead.score).toBe('85');
    expect(lead.regDate).toBe('22-11-2026');
  });

  test('TC-04: Filter leads by Program and Source', async () => {
    await leadConsole.filterByProgram('UG-BTECH-ET');
    await leadConsole.filterBySource('Organic');

    const rowCount = await leadConsole.tableRows.count();
    expect(rowCount).toBeGreaterThan(0);

    // Verify the first visible row matches applied filters
    const firstRowEnquiry = await leadConsole.tableRows.first().locator('td').nth(1).innerText();
    expect(firstRowEnquiry).toBeTruthy();
    await expect(leadConsole.tableRows.first().locator('td').nth(4)).toHaveText('UG-BTECH-ET');
    await expect(leadConsole.tableRows.first().locator('td').nth(6)).toHaveText('Organic');
  });

  test('TC-05: Filter leads by Verification Status', async () => {
    await leadConsole.filterByStatus('Verified');
    await expect(leadConsole.statusSelect).toHaveValue('Verified');
  });

  test('TC-06: Search lead by Email ', async () => {
    const targetEmail = 'student1795334290570@yopmail.com';
    await leadConsole.searchLead(targetEmail);

    await expect(leadConsole.tableRows).toHaveCount(1);
    const result = await leadConsole.getRowData(targetEmail);
    expect(result.name).toBe('Arjun');
    expect(result.type).toBe('Cold');
  });

  test('TC-07: Search with non-existent query returns zero rows', async () => {
    await leadConsole.searchLead('NON_EXISTENT_LEAD_99999');
    await expect(leadConsole.tableRows).toHaveCount(0);
  });

  test('TC-08: Verify individual and Select-All checkbox selection', async () => {
    // Select a single row by numeric ID
    await leadConsole.selectRowCheckbox('1292');
    await expect(leadConsole.getRow('1292').locator('input[type="checkbox"]')).toBeChecked();

    // Select all rows via header checkbox
    await leadConsole.selectAllLeads();
    const rowCount = await leadConsole.tableRows.count();
    for (let i = 0; i < rowCount; i++) {
      await expect(leadConsole.tableRows.nth(i).locator('input[type="checkbox"]')).toBeChecked();
    }
  });

  test('TC-09: Verify action toolbar buttons are visible and interactive', async () => {
    await expect(leadConsole.downloadButton).toBeVisible();
    await expect(leadConsole.communicateButton).toBeVisible();
    await expect(leadConsole.reassignLeadButton).toBeVisible();
    await expect(leadConsole.changeLeadStageButton).toBeVisible();
    await expect(leadConsole.addLeadButton).toBeVisible();

    // Select two leads and trigger Change Lead Stage
    await leadConsole.selectRowCheckbox('ENQ/SU/2026/000256');
    await leadConsole.selectRowCheckbox('ENQ/SU/2026/000255');
    await leadConsole.changeLeadStageButton.click();
  });

  test('TC-10: Trigger row-level Communicate and Options menu icons', async () => {
    const targetEnquiry = 'ENQ/SU/2026/000256';
    const row = leadConsole.getRow(targetEnquiry);

    await expect(row.locator('i[title="Communicate"]')).toBeVisible();
    await leadConsole.clickRowCommunicate(targetEnquiry);

    await expect(row.locator('i.mdi-dots-vertical')).toBeVisible();
    await leadConsole.openRowOptionsMenu(targetEnquiry);
  });

  test.describe('Lead Console - Edit Lead, Change Stage & Reassign Lead Modals', () => {
 // let leadConsole: LeadConsolePage;
  let adminLogin: AdminLoginPage;
  const targetLead = 'ENQ/SU/2026/000250';

//   test.beforeEach(async ({ page }) => {
//     adminLogin = new AdminLoginPage(page);
//     leadConsole = new LeadConsolePage(page);

//     await adminLogin.login('admin@yopmail.com', 'Sree@12345');
//     await leadConsole.gotoLeadManagement();
//   });

  test('Edit Lead: open modal, update fields, and submit', async () => {
    await leadConsole.clickRowMenuAction(targetLead, 'Edit Lead');
    await expect(leadConsole.editLeadModal).toBeVisible();

    await leadConsole.editLeadDetails(
      {
        name: 'Rohan Updated',
        lastName: 'Sharma',
        countryCode1: '+91',
        mobile: '9876543210',
        course: 'UG-BTECH-ET',
        specialization: 'CSE – Data Science',
        state: 'Telangana',
        city: 'Hyderabad',
      },
      true
    );

    await expect(leadConsole.editLeadModal).toBeHidden();
  });

  test('Edit Lead: search counsellor and close modal via close icon', async () => {
    await leadConsole.clickRowMenuAction(targetLead, 'Edit Lead');
    await expect(leadConsole.editLeadModal).toBeVisible();

    await leadConsole.editLeadDetails(
      {
        counsellorSearch: 'Sivateja',
      },
      false
    );

    await leadConsole.closeEditLeadModal();
    await expect(leadConsole.editLeadModal).toBeHidden();
  });

  test('Change Stage: select new lead stage and submit', async () => {
    await leadConsole.clickRowMenuAction(targetLead, 'Change Stage');
    await expect(leadConsole.changeStageModal).toBeVisible();

    await leadConsole.updateLeadStage('Interested', true);
    await expect(leadConsole.changeStageModal).toBeHidden();
  });

  test('Change Stage: cancel modal without saving changes', async () => {
    await leadConsole.clickRowMenuAction(targetLead, 'Change Stage');
    await expect(leadConsole.changeStageModal).toBeVisible();

    await leadConsole.updateLeadStage('Follow-up', false);
    await leadConsole.cancelChangeStageModal();
    await expect(leadConsole.changeStageModal).toBeHidden();
  });

  test('Reassign Lead: select counsellor and close modal', async () => {
    await leadConsole.clickRowMenuAction(targetLead, 'Reassign Lead');
    await expect(leadConsole.reassignLeadModal).toBeVisible();

    await expect(leadConsole.reassignLeadModal).toContainText('Present Counsellor :');
    await leadConsole.reassignLeadCounsellor('Sivateja Dwadasi', false);

    await leadConsole.closeReassignLeadModal();
    await expect(leadConsole.reassignLeadModal).toBeHidden();
  });
});


});