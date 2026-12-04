(function () {
    const MAX_FILE_SIZE = 10 * 1024 * 1024;
    const MAX_FILES = 5;
    const ALLOWED_EXTENSIONS = new Set(['pdf', 'xls', 'xlsx', 'doc', 'docx', 'dwg', 'jpg', 'jpeg', 'png']);
    const FILE_ACCEPT = '.pdf,.xls,.xlsx,.doc,.docx,.dwg,.jpg,.jpeg,.png';
    const handlers = [];

    window.cotmShowToast = function (message, type) {
        const toast = document.createElement('div');
        const alertType = type === 'error' ? 'danger' : (type || 'info');
        toast.className = `alert alert-${alertType} shadow position-fixed top-0 end-0 m-3`;
        toast.setAttribute('role', 'status');
        toast.style.zIndex = '1080';
        toast.textContent = message;
        document.body.append(toast);
        window.setTimeout(function () { toast.remove(); }, 6000);
    };

    function notify(message, type) {
        if (typeof window.showToast === 'function') window.showToast(message, type);
        else window.cotmShowToast(message, type);
    }

    function translate(key, fallback) {
        return window.i18n && window.i18n.isReady ? window.i18n.t(key) : fallback;
    }

    function extensionOf(file) {
        const dot = file.name.lastIndexOf('.');
        return dot < 0 ? '' : file.name.slice(dot + 1).toLowerCase();
    }

    class FileUploadHandler {
        constructor(input) {
            this.input = input;
            this.selectedFiles = Array.from(input.files || []);
            this.container = input.closest('.file-upload-container');
            this.dropzone = null;
            this.list = null;
            this.counter = null;
            this.buildInterface();
            this.bindEvents();
            this.renderFiles();
        }

        buildInterface() {
            if (!this.container) {
                this.container = document.createElement('div');
                this.container.className = 'file-upload-container';
                const dropzone = document.createElement('div');
                dropzone.className = 'file-dropzone text-center p-4 border rounded';
                dropzone.style.borderStyle = 'dashed';
                this.input.before(this.container);
                this.container.append(dropzone);
                dropzone.append(this.input);
            }

            this.dropzone = this.container.querySelector('.file-dropzone');
            if (!this.dropzone) {
                this.dropzone = document.createElement('div');
                this.dropzone.className = 'file-dropzone text-center p-4 border rounded';
                this.dropzone.style.borderStyle = 'dashed';
                this.container.prepend(this.dropzone);
                this.dropzone.append(this.input);
            }

            this.dropzone.tabIndex = 0;
            this.dropzone.dataset.i18nAriaLabel = 'distributor.file_upload_area';
            this.dropzone.setAttribute('aria-label', 'File upload area');
            if (!this.dropzone.querySelector('.fa-cloud-upload-alt')) {
                const icon = document.createElement('i');
                icon.className = 'fas fa-cloud-upload-alt fa-2x mb-2 text-primary';
                icon.setAttribute('aria-hidden', 'true');
                this.dropzone.prepend(icon);
            }

            let prompt = this.dropzone.querySelector('[data-i18n="distributor.drag_drop"]');
            if (!prompt) {
                prompt = document.createElement('p');
                prompt.className = 'file-upload-prompt';
                prompt.dataset.i18n = 'distributor.drag_drop';
                this.dropzone.append(prompt);
            }
            prompt.textContent = 'Drag files here or click';

            let browseButton = this.dropzone.querySelector('.browse-btn');
            if (!browseButton) {
                browseButton = document.createElement('button');
                browseButton.type = 'button';
                browseButton.className = 'btn btn-outline-primary browse-btn';
                browseButton.dataset.i18n = 'distributor.browse_files';
                browseButton.textContent = 'Browse Files';
                this.dropzone.append(browseButton);
            }
            this.browseButton = browseButton;

            this.input.name = 'attachment[]';
            this.input.multiple = true;
            this.input.accept = FILE_ACCEPT;
            this.input.classList.add('visually-hidden');
            this.input.dataset.i18nAriaLabel = 'distributor.choose_files';
            this.input.setAttribute('aria-label', 'Choose files to attach');

            this.list = this.container.querySelector('.file-list');
            if (!this.list) {
                this.list = document.createElement('ul');
                this.list.className = 'file-list list-group mt-3';
                this.container.append(this.list);
            }

            this.counter = this.container.querySelector('.file-counter');
            if (!this.counter) {
                this.counter = document.createElement('p');
                this.counter.className = 'file-counter small mt-2 mb-0';
                this.container.append(this.counter);
            }
            this.counter.setAttribute('aria-live', 'polite');

            let note = this.container.querySelector('.file-upload-fallback');
            if (!note) {
                note = document.createElement('small');
                note.className = 'text-muted file-upload-fallback d-block mt-2';
                note.dataset.i18n = 'distributor.attachment_free_tier_note';
                note.textContent = 'If you are on our free-tier submission service, please email your files directly to elnaconstructionmaterialsplc@gmail.com and reference your submission. We are upgrading to enable automatic attachments.';
                this.dropzone.append(note);
            }
        }

        bindEvents() {
            this.input.addEventListener('change', () => this.addFiles(Array.from(this.input.files || [])));
            this.browseButton.addEventListener('click', () => this.input.click());
            this.dropzone.addEventListener('click', (event) => {
                if (event.target === this.input || event.target.closest('button')) return;
                this.input.click();
            });
            this.dropzone.addEventListener('keydown', (event) => {
                if (event.target === this.dropzone && (event.key === 'Enter' || event.key === ' ')) {
                    event.preventDefault();
                    this.input.click();
                }
            });
            this.dropzone.addEventListener('dragover', (event) => {
                event.preventDefault();
                this.dropzone.classList.add('is-dragging');
            });
            this.dropzone.addEventListener('dragleave', (event) => {
                if (!this.dropzone.contains(event.relatedTarget)) this.dropzone.classList.remove('is-dragging');
            });
            this.dropzone.addEventListener('drop', (event) => {
                event.preventDefault();
                this.dropzone.classList.remove('is-dragging');
                if (event.dataTransfer) this.addFiles(Array.from(event.dataTransfer.files));
            });
            this.list.addEventListener('click', (event) => {
                const button = event.target.closest('[data-remove-index]');
                if (button) this.removeFile(Number(button.dataset.removeIndex));
            });
        }

        addFiles(newFiles) {
            const updated = this.selectedFiles.slice();
            newFiles.forEach((file) => {
                const extension = extensionOf(file);
                if (!ALLOWED_EXTENSIONS.has(extension)) {
                    notify(translate('upload.type_not_allowed', '{filename}: file type is not allowed.')
                        .replace('{filename}', file.name), 'error');
                    return;
                }
                if (file.size > MAX_FILE_SIZE) {
                    notify(translate('upload.file_too_large', '{filename}: files must be 10 MB or smaller.')
                        .replace('{filename}', file.name), 'error');
                    return;
                }
                if (updated.some((existing) =>
                    existing.name === file.name && existing.size === file.size && existing.lastModified === file.lastModified
                )) return;
                if (updated.length >= MAX_FILES) {
                    notify(translate('upload.max_files', 'You can attach a maximum of 5 files.'), 'error');
                    return;
                }
                updated.push(file);
            });
            this.selectedFiles = updated;
            this.syncInputFiles();
            this.renderFiles();
        }

        syncInputFiles() {
            if (typeof DataTransfer === 'undefined') {
                this.input.value = '';
                if (this.selectedFiles.length) {
                    notify(translate('upload.file_list_unsupported', 'This browser cannot update the selected file list. Please choose your files again.'), 'error');
                    this.selectedFiles = [];
                }
                return;
            }
            const transfer = new DataTransfer();
            this.selectedFiles.forEach((file) => transfer.items.add(file));
            this.input.files = transfer.files;
        }

        removeFile(index) {
            this.selectedFiles.splice(index, 1);
            this.syncInputFiles();
            this.renderFiles();
        }

        renderFiles() {
            this.list.replaceChildren();
            this.selectedFiles.forEach((file, index) => {
                const item = document.createElement('li');
                item.className = 'list-group-item d-flex justify-content-between align-items-center gap-2';
                const description = document.createElement('span');
                description.textContent = `${file.name} (${(file.size / (1024 * 1024)).toFixed(2)} MB)`;
                const remove = document.createElement('button');
                remove.type = 'button';
                remove.className = 'btn btn-sm btn-outline-danger';
                remove.dataset.removeIndex = String(index);
                remove.dataset.i18n = 'upload.remove';
                remove.setAttribute('aria-label', `${translate('upload.remove', 'Remove')} ${file.name}`);
                remove.textContent = translate('upload.remove', 'Remove');
                item.append(description, remove);
                this.list.append(item);
            });
            this.counter.textContent = `${this.selectedFiles.length}/${MAX_FILES} ${translate('upload.files', 'files')}`;
        }

        validateFileSizes() {
            const oversized = Array.from(this.input.files || []).find((file) => file.size > MAX_FILE_SIZE);
            if (!oversized) return true;
            notify(translate('upload.file_too_large', '{filename}: files must be 10 MB or smaller.')
                .replace('{filename}', oversized.name), 'error');
            this.dropzone.focus();
            return false;
        }
    }

    window.FileUploadHandler = FileUploadHandler;
    window.validateUploadedFileSizes = function (form) {
        return handlers
            .filter((handler) => handler.input.form === form)
            .every((handler) => handler.validateFileSizes());
    };

    function initialize() {
        document.querySelectorAll('input[type="file"][name="attachment[]"]').forEach((input) => {
            const handler = new FileUploadHandler(input);
            handlers.push(handler);
        });

        const forms = new Set(handlers.map((handler) => handler.input.form).filter(Boolean));
        forms.forEach((form) => {
            form.addEventListener('submit', function (event) {
                if (!window.validateUploadedFileSizes(form)) event.preventDefault();
            });
            document.addEventListener('languageChanged', function () {
                handlers.forEach((handler) => handler.renderFiles());
            });
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initialize);
    } else {
        initialize();
    }
})();
