<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Share invoice</title>
<style>
body{font:16px system-ui;color:#162622;background:#f4f8f6;margin:0;padding:24px}
main{max-width:480px;margin:48px auto;background:white;border:1px solid #d9e5df;border-radius:16px;padding:24px}
button,a{font:inherit} button{background:#08775d;color:white;border:0;border-radius:8px;padding:12px 16px;cursor:pointer} button:disabled{opacity:.55}
label,input{display:block} input{box-sizing:border-box;width:100%;margin:8px 0 16px;padding:10px;border:1px solid #aabeb7;border-radius:8px;font:inherit} a{color:#075c49} .actions{display:flex;flex-wrap:wrap;gap:14px;align-items:center}
</style></head>
<body><main>
<h1>Share invoice</h1><p>{{ $invoiceCode }}</p>
<label for="recipient">Customer WhatsApp number with country code</label>
<input id="recipient" type="tel" autocomplete="tel" value="{{ $phone }}">
<div class="actions">
<button type="button" id="send">Send PDF on WhatsApp</button>
<button type="button" id="share" disabled>Share PDF…</button>
<a id="download" href="{{ $downloadUrl }}">Download PDF</a>
<a id="chat" href="https://web.whatsapp.com/" target="_blank" rel="noopener noreferrer">Open WhatsApp chat</a>
</div>
<p id="status" role="status">Preparing the PDF. You can also download it and attach it in WhatsApp.</p>
</main>
<script>
const recipient = document.getElementById('recipient');
const statusText = document.getElementById('status');
const share = document.getElementById('share');
const chat = document.getElementById('chat');
const download = document.getElementById('download');
const code = @json($invoiceCode);
const send = document.getElementById('send');
let sent = false;
async function invoicePDF() {
    const response = await fetch(download.href, { credentials: 'same-origin' });
    if (!response.ok || !response.headers.get('content-type')?.includes('application/pdf')) {
        throw new Error('Could not load the invoice PDF.');
    }
    return new File([await response.blob()], code.replace(/[^a-z0-9_-]/gi, '-').slice(0, 100) + '.pdf', { type: 'application/pdf' });
}
send.addEventListener('click', async () => {
    if (sent || send.disabled) return;
    const number = recipient.value.replace(/[\s().-]/g, '').replace(/^00/, '+');
    if (!/^\+[1-9]\d{6,14}$/.test(number)) {
        statusText.textContent = 'Enter the customer’s international WhatsApp number, including + and country code.';
        recipient.focus();
        return;
    }
    send.disabled = true;
    recipient.disabled = true;
    statusText.textContent = 'Sending invoice…';
    try {
        const data = new FormData();
        data.append('phone', number.slice(1));
        data.append('file', await invoicePDF());
        const response = await fetch('/wa-app/api/openwa/invoice', {
            method: 'POST', credentials: 'same-origin',
            headers: {'Accept': 'application/json'}, body: data,
        });
        const result = await response.json().catch(() => null);
        if (!response.ok || !result?.data?.message_id) {
            throw new Error(result?.message || 'Could not confirm the send. Check the WhatsApp connection and conversation.');
        }
        sent = true;
        statusText.textContent = 'WhatsApp accepted the invoice for ' + number + '.';
        send.textContent = 'Invoice sent';
    } catch (error) {
        statusText.textContent = error.message || 'Could not confirm the send.';
    } finally {
        send.disabled = sent;
        recipient.disabled = sent;
    }
});
function chatTarget() {
    const number = recipient.value.replace(/[\s().-]/g, '').replace(/^00/, '+');
    if (!/^\+?[1-9]\d{6,14}$/.test(number)) return '';
    return 'https://wa.me/' + number.replace(/^\+/, '') +
        '?text=' + encodeURIComponent('Hello, please find attached invoice ' + code + '.');
}
recipient.addEventListener('input', () => { chat.href = chatTarget() || 'https://web.whatsapp.com/'; });
chat.href = chatTarget() || 'https://web.whatsapp.com/';
chat.addEventListener('click', event => {
    if (chatTarget()) return;
    event.preventDefault();
    statusText.textContent = 'Enter the customer’s WhatsApp number with its country code.';
    recipient.focus();
});
async function preparePDF() {
    try {
        const file = await invoicePDF();
        if (!navigator.canShare?.({ files: [file] })) throw new Error();
        share.disabled = false;
        share.addEventListener('click', async () => {
            try { await navigator.share({ files: [file], title: code }); }
            catch (error) {
                if (error.name !== 'AbortError') statusText.textContent = 'Download the PDF and attach it in WhatsApp.';
            }
        });
    } catch {
        share.hidden = true;
    }
}
statusText.textContent = 'Send from your linked Stoflio WhatsApp account.';
preparePDF();
</script></body></html>
