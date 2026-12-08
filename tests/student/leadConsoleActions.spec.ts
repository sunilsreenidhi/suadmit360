import { test, expect } from '@playwright/test';
import { LeadConsolePage } from '../../pages/student/LeadConsolePage';
import {AdminLoginPage} from '../../pages/student/AdminLoginPage';
import {AdminSidebarPage} from '../../pages/student/AdminSidebarPage';

test.describe('Lead Console Functional Suite', () => {
  let leadConsole: LeadConsolePage;
    let adminLogin: AdminLoginPage;
    let adminSidebar: AdminSidebarPage;
      const targetLead = 'ENQ/SU/2026/000250';


  test.beforeEach(async ({ page }) => {
    adminLogin = new AdminLoginPage(page);
    leadConsole = new LeadConsolePage(page);
    adminSidebar = new AdminSidebarPage(page);
    await adminLogin.adminLogin('admin@yopmail.com', 'Sree@12345');
    await adminSidebar.goToLeadConsole();
  });
  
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
