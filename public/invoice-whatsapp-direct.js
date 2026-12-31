document.addEventListener('click', async (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element && event.target.closest('a[href]');
    if (!link || link.origin !== location.origin || !/^\/business\/invoice\/\d+\/share$/.test(link.pathname)) return;
    event.preventDefault();
    const statusId = 'invoice-whatsapp-feedback';
    let status = document.getElementById(statusId);
    if (!status) {
        status = document.createElement('div');
        status.id = statusId;
        status.setAttribute('role', 'status');
        Object.assign(status.style, {position:'fixed',right:'16px',bottom:'16px',zIndex:'100000',maxWidth:'min(420px, 90vw)',padding:'14px 18px',borderRadius:'10px',background:'#075c49',color:'#fff',boxShadow:'0 4px 18px #0003'});
        document.body.append(status);
    }
    if (document.querySelector('[data-invoice-sending]')) return;
    if (link.dataset.invoiceSent) {
        status.textContent = 'This invoice was already sent from this page.';
        return;
    }
    link.dataset.invoiceSending = 'true';
    link.setAttribute('aria-busy', 'true');
    status.textContent = 'Preparing invoice…';
    try {
        const meta = await fetch(link.href, {headers:{Accept:'application/json'}, credentials:'same-origin'});
        if (!meta.ok) throw new Error('Could not open this invoice.');
        const {phone, downloadUrl, invoiceCode} = await meta.json();
        if (!/^\+[1-9]\d{6,14}$/.test(phone)) {
            location.assign(link.href);
            return;
        }
        const pdf = await fetch(downloadUrl, {credentials:'same-origin'});
        if (!pdf.ok || !pdf.headers.get('content-type')?.includes('application/pdf')) throw new Error('Could not load the invoice PDF.');
        const data = new FormData();
        data.append('phone', phone.slice(1));
        data.append('file', await pdf.blob(), String(invoiceCode).replace(/[^a-z0-9_-]/gi, '-').slice(0,100) + '.pdf');
        status.textContent = 'Sending invoice on WhatsApp…';
        const response = await fetch('/wa-app/api/openwa/invoice', {method:'POST',credentials:'same-origin',headers:{Accept:'application/json'},body:data});
        const result = await response.json().catch(() => null);
        if (!response.ok || !result?.data?.message_id) throw new Error(result?.message || 'WhatsApp did not confirm the send. Check the chat before retrying.');
        link.dataset.invoiceSent = 'true';
        status.textContent = 'WhatsApp accepted invoice ' + invoiceCode + ' for ' + phone + '.';
    } catch (error) {
        status.textContent = error.message || 'Could not send the invoice.';
    } finally {
        delete link.dataset.invoiceSending;
        link.removeAttribute('aria-busy');
    }
});
