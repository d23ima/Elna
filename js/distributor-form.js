function showDistributorFormAlert(form, message) {
    let alert = form.querySelector('.distributor-form-alert');
    if (!alert) {
        alert = document.createElement('div');
        alert.className = 'alert alert-danger distributor-form-alert';
        alert.setAttribute('role', 'alert');
        form.prepend(alert);
    }
    alert.textContent = message;
}

function validateDistributorForm(form) {
    const email = form.querySelector('[name="email"]');
    const phone = form.querySelector('[name="phone"]');
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phonePattern = /^(\+251|0)[79][0-9]{8}$/;
    const emailIsValid = emailPattern.test(email.value.trim());
    const phoneIsValid = phonePattern.test(phone.value.trim());
    const formIsValid = form.checkValidity();

    email.classList.toggle('is-invalid', !emailIsValid);
    phone.classList.toggle('is-invalid', !phoneIsValid);

    if (!formIsValid || !emailIsValid || !phoneIsValid) {
        showDistributorFormAlert(form, window.i18n
            ? window.i18n.t('distributor.form.alert')
            : 'Enter a valid email and Ethiopian phone number, for example 0911 234 567.');
        const firstInvalid = form.querySelector(':invalid') ||
            (!emailIsValid ? email : phone);
        firstInvalid.focus();
        return false;
    }

    const alert = form.querySelector('.distributor-form-alert');
    if (alert) alert.remove();
    return true;
}

document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('distributorForm');
    if (!form) return;
    form.noValidate = true;

    form.addEventListener('submit', function (event) {
        event.preventDefault();
        if (!validateDistributorForm(form)) return;
        if (typeof window.validateUploadedFileSizes === 'function' &&
            !window.validateUploadedFileSizes(form)) return;
        form.submit();
    });
});
