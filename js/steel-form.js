function showSteelFormAlert(form, message) {
    let alert = form.querySelector('.steel-form-alert');
    if (!alert) {
        alert = document.createElement('div');
        alert.className = 'col-12 alert alert-danger steel-form-alert';
        alert.setAttribute('role', 'alert');
        form.prepend(alert);
    }
    alert.textContent = message;
}

function validateSteelForm(form) {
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
        showSteelFormAlert(form, window.i18n
            ? window.i18n.t('steel.form.alert')
            : 'Enter a valid email and Ethiopian phone number, for example 0911 234 567.');
        const firstInvalid = form.querySelector(':invalid') ||
            (!emailIsValid ? email : phone);
        firstInvalid.focus();
        return false;
    }

    const alert = form.querySelector('.steel-form-alert');
    if (alert) alert.remove();
    return true;
}

window.validateSteelForm = validateSteelForm;

document.addEventListener('DOMContentLoaded', function () {
    const category = document.getElementById('steelCategory');
    const details = document.getElementById('productDetails');
    const form = document.getElementById('steelQuoteForm');
    if (!category || !details || !form) return;
    form.noValidate = true;

    const fields = {
        rebar: [
            { label: 'Grade', name: 'grade', type: 'select', required: true, options: ['Grade 500', 'Grade 400', 'Epoxy-Coated'] },
            { label: 'Diameter', name: 'diameter', type: 'select', required: true, options: ['10 mm', '12 mm', '14 mm', '16 mm', '18 mm', '20 mm', '25 mm', '30 mm', '32 mm', '36 mm'] },
            { label: 'Length', name: 'length', type: 'select', options: ['12 m standard', '6 m', 'Other (specify in message)'] },
            { label: 'Cut & bent per drawing (attach drawing)', name: 'cut_and_bend', type: 'checkbox' }
        ],
        rhs: [
            { label: 'RHS Size', name: 'rhs_size', type: 'select', required: true, options: ['40x20', '50x25', '60x30', '60x40', '80x40', '100x50', '100x60', '120x60', '120x80', '150x75', '150x100', '180x100', '200x100', '200x150', '250x150', '300x200', '400x200', 'Other'] },
            { label: 'Wall Thickness (mm)', name: 'wall_thickness', type: 'select', required: true, options: ['1.6', '2.0', '2.5', '3.0', '4.0', '5.0', '6.0', '8.0', '10.0', '12.0', '12.5', 'Other'] },
            { label: 'Length', name: 'length', type: 'select', options: ['6 m', '12 m', 'Other'] }
        ],
        'i-beam': [
            { label: 'Designation', name: 'ibeam_designation', type: 'select', required: true, options: ['IPE 100', 'IPE 120', 'IPE 140', 'IPE 160', 'IPE 180', 'IPE 200', 'IPE 220', 'IPE 240', 'IPE 270', 'IPE 300', 'IPE 360', 'IPE 400', 'IPE 500', 'IPE 600', 'HEA/HEB', 'UB', 'UC', 'Other'] },
            { label: 'Length', name: 'length', type: 'select', options: ['6 m', '12 m', '15 m', 'Other'] }
        ],
        't-beam': [
            { label: 'Designation', name: 'tbeam_designation', type: 'select', required: true, options: ['TB-100', 'TB-120', 'TB-140', 'TB-160', 'TB-180', 'TB-200', 'TB-220', 'TB-250', 'TB-300', 'Custom fabrication'] },
            { label: 'I will upload a fabrication drawing', name: 'drawing_required', type: 'checkbox' }
        ],
        'metal-sheet': [
            { label: 'Sheet Type', name: 'sheet_type', type: 'select', required: true, options: ['Galvanized (GI)', 'Prepainted (PPGI)', 'Cold-Rolled (CR)', 'Hot-Rolled (HR)', 'Chequered/Checkered', 'Corrugated', 'Stainless 304', 'Stainless 316'] },
            { label: 'Thickness', name: 'sheet_thickness', type: 'text', required: true, placeholder: 'e.g. 1.2 mm' },
            { label: 'Sheet Size', name: 'sheet_size', type: 'select', options: ['1000x2000', '1220x2440', '1500x3000', '1500x6000', '2000x6000', 'Custom'] },
            { label: 'Grade', name: 'sheet_grade', type: 'text', placeholder: 'e.g. SGCC, DX51D, SS304' }
        ],
        'angles-channels': [
            { label: 'Type', name: 'section_type', type: 'select', required: true, options: ['Equal Angle', 'Unequal Angle', 'U-Channel (UPN)', 'C-Purlin', 'Flat Bar', 'Square Bar', 'Round Bar'] },
            { label: 'Size', name: 'section_size', type: 'text', required: true, placeholder: 'e.g. 50x50x5 mm' },
            { label: 'Length', name: 'length', type: 'select', options: ['6 m', '12 m'] }
        ],
        'plates-coils': [
            { label: 'Product', name: 'plate_product', type: 'select', required: true, options: ['Hot-Rolled Plate', 'Chequered Plate', 'Galvanized Sheet', 'Steel Coil', 'Slit Coil'] },
            { label: 'Thickness', name: 'plate_thickness', type: 'text', required: true, placeholder: 'e.g. 6 mm' },
            { label: 'Dimension', name: 'plate_dimension', type: 'text', placeholder: 'e.g. 1500x6000 mm' }
        ],
        other: [
            { label: 'Product Specification', name: 'other_spec', type: 'textarea', required: true, rows: 3, placeholder: 'Describe the steel product you need, including dimensions and quantity' }
        ]
    };
    const labelKeys = {
        grade: 'steel.form.grade',
        diameter: 'steel.form.diameter',
        length: 'steel.form.length',
        cut_and_bend: 'steel.form.cut_and_bend',
        rhs_size: 'steel.form.rhs_size',
        wall_thickness: 'steel.form.wall_thickness',
        ibeam_designation: 'steel.form.designation',
        tbeam_designation: 'steel.form.designation',
        drawing_required: 'steel.form.drawing_required',
        sheet_type: 'steel.form.sheet_type',
        sheet_thickness: 'steel.form.thickness',
        sheet_size: 'steel.form.sheet_size',
        sheet_grade: 'steel.form.sheet_grade',
        section_type: 'steel.form.section_type',
        section_size: 'steel.form.section_size',
        plate_product: 'steel.form.plate_product',
        plate_thickness: 'steel.form.plate_thickness',
        plate_dimension: 'steel.form.plate_dimension',
        other_spec: 'steel.form.other_spec'
    };
    const placeholderKeys = {
        sheet_thickness: 'steel.form.placeholder_sheet_thickness',
        sheet_grade: 'steel.form.placeholder_sheet_grade',
        section_size: 'steel.form.placeholder_section_size',
        plate_thickness: 'steel.form.placeholder_plate_thickness',
        plate_dimension: 'steel.form.placeholder_plate_dimension',
        other_spec: 'steel.form.placeholder_other_spec'
    };

    function renderFields() {
        details.replaceChildren();
        const definitions = fields[category.value] || [];
        if (!definitions.length) return;

        const row = document.createElement('div');
        row.className = 'row g-3 mt-1';
        definitions.forEach(function (definition) {
            const column = document.createElement('div');
            column.className = definition.type === 'checkbox' || definition.type === 'textarea'
                ? 'col-12'
                : 'col-md-6';

            if (definition.type === 'checkbox') {
                const wrapper = document.createElement('div');
                wrapper.className = 'form-check';
                const input = document.createElement('input');
                input.className = 'form-check-input';
                input.type = 'checkbox';
                input.name = definition.name;
                input.value = 'yes';
                input.id = `steel-${definition.name}`;
                const label = document.createElement('label');
                label.className = 'form-check-label';
                label.htmlFor = input.id;
                label.textContent = definition.label;
                label.dataset.i18n = labelKeys[definition.name];
                wrapper.append(input, label);
                column.append(wrapper);
            } else {
                let input;
                if (definition.type === 'select') {
                    input = document.createElement('select');
                } else if (definition.type === 'textarea') {
                    input = document.createElement('textarea');
                } else {
                    input = document.createElement('input');
                    input.type = definition.type;
                }
                const id = `steel-${definition.name}`;
                input.id = id;
                input.name = definition.name;
                input.required = Boolean(definition.required);
                input.className = definition.type === 'select' ? 'form-select' : 'form-control';
                if (definition.placeholder) {
                    input.placeholder = definition.placeholder;
                    input.dataset.i18nPlaceholder = placeholderKeys[definition.name];
                }
                if (definition.rows) input.rows = definition.rows;

                if (definition.type === 'select') {
                    const placeholder = document.createElement('option');
                    placeholder.value = '';
                    placeholder.textContent = 'Select';
                    placeholder.dataset.i18n = 'steel.form.select';
                    input.append(placeholder);
                    definition.options.forEach(function (optionText) {
                        const option = document.createElement('option');
                        option.value = optionText;
                        option.textContent = optionText;
                        if (optionText === 'Other') option.dataset.i18n = 'common.other';
                        if (optionText === 'Other (specify in message)') {
                            option.dataset.i18n = 'steel.form.other_specify';
                        }
                        input.append(option);
                    });
                }

                const label = document.createElement('label');
                label.className = 'form-label';
                label.htmlFor = id;
                label.textContent = definition.label + (definition.required ? ' *' : '');
                label.dataset.i18n = labelKeys[definition.name] +
                    (definition.required ? '_required' : '');
                column.append(label, input);
            }
            row.append(column);
        });
        details.append(row);

        if (window.i18n && window.i18n.isReady) {
            window.i18n.apply();
        }
    }

    category.addEventListener('change', renderFields);
    renderFields();

    form.addEventListener('submit', function (event) {
        event.preventDefault();
        if (!validateSteelForm(form)) return;
        if (typeof window.validateUploadedFileSizes === 'function' &&
            !window.validateUploadedFileSizes(form)) return;

        if (typeof window.showToast === 'function') {
            window.showToast(window.i18n
                ? window.i18n.t('steel.form.submit_warning')
                : 'If submission fails, email your request with attachments to elnaconstructionmaterialsplc@gmail.com', 'warning');
        } else if (typeof window.cotmShowToast === 'function') {
            window.cotmShowToast(window.i18n
                ? window.i18n.t('steel.form.submit_warning')
                : 'If submission fails, email your request with attachments to elnaconstructionmaterialsplc@gmail.com', 'warning');
        }
        form.submit();
    });
});
