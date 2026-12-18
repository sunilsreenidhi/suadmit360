import{test,expect}from'@playwright/test';
import { getValidStudentData } from '../../../test-data/studentData.js';
import { StudentRegistrationPage } from '../../../pages/student/StudentRegistrationPage.js';
import { AdminLoginPage } from '../../../pages/student/AdminLoginPage.js';
import { AdminSidebarPage } from '../../../pages/student/AdminSidebarPage.js';
import { RawLeadsPage } from '../../../pages/student/RawLeadsPage.js';

test('Verify  Student Registration is Successful with Mandatory Fields',{tag: ['@Smoke']}, async ({ page }) => {

    const registrationPage = new StudentRegistrationPage(page);
    const studentData= getValidStudentData();
    await registrationPage.navigateToRegistration();
    await registrationPage.fillRegistrationForm(studentData);
    await registrationPage.fillOtpField(studentData.mobile);
     await registrationPage.submitRegistration();
    await expect(page).toHaveURL(/.*dashboard/);
     
});

test('Verify Course and Specialization Dependent Dropdowns updates with matching courses',{tag: ['@Smoke']}, async ({ page }) => {

    const registrationPage = new StudentRegistrationPage(page);
    await registrationPage.navigateToRegistration();
    await registrationPage.selectCourse('UG-BTECH-ET');
    const specializationOptions = await registrationPage.getSpecializationOptions();
    expect(specializationOptions.length).toBeGreaterThan(1);
    expect(specializationOptions).toContain('Computer Science Engineering');

});
