
document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const fileList = document.getElementById('fileList');
    const convertedContent = document.getElementById('convertedContent');

    // File input handling
    dropZone.addEventListener('click', () => fileInput.click());
    
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('dragover');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        handleFiles(e.dataTransfer.files);
    });

    fileInput.addEventListener('change', (e) => {
        handleFiles(e.target.files);
    });

    function handleFiles(files) {
        Array.from(files).forEach(file => {
            uploadFile(file);
        });
    }

    async function uploadFile(file) {
        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch('/convert', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();
            
            if (response.ok) {
                displayConvertedContent(data);
            } else {
                throw new Error(data.error || 'Conversion failed');
            }
        } catch (error) {
            alert(error.message);
        }
    }

    function displayConvertedContent(data) {
        const content = document.createElement('div');
        content.className = 'converted-content';
        
        const header = document.createElement('div');
        header.className = 'd-flex justify-content-between align-items-center mb-2';
        
        const title = document.createElement('h5');
        title.textContent = data.filename;
        
        const buttonGroup = document.createElement('div');
        
        const copyBtn = document.createElement('button');
        copyBtn.className = 'btn btn-sm btn-outline-primary btn-copy';
        copyBtn.textContent = 'Copy';
        copyBtn.onclick = () => {
            navigator.clipboard.writeText(data.markdown);
            copyBtn.textContent = 'Copied!';
            setTimeout(() => copyBtn.textContent = 'Copy', 2000);
        };
        
        const downloadBtn = document.createElement('button');
        downloadBtn.className = 'btn btn-sm btn-primary';
        downloadBtn.textContent = 'Download';
        downloadBtn.onclick = () => {
            const blob = new Blob([data.markdown], {type: 'text/markdown'});
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = data.filename.replace(/\.[^/.]+$/, '') + '.md';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        };
        
        buttonGroup.appendChild(copyBtn);
        buttonGroup.appendChild(downloadBtn);
        header.appendChild(title);
        header.appendChild(buttonGroup);
        
        const pre = document.createElement('pre');
        pre.textContent = data.markdown;
        
        content.appendChild(header);
        content.appendChild(pre);
        convertedContent.insertBefore(content, convertedContent.firstChild);
    }
});
