// Minimal dependency-free PDF receipt. All data stays on the current device.
export type ReceiptLine = {text:string; bold?:boolean; url?:string};
function ascii(value:string){return value.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/₹/g,'INR ').replace(/[–—]/g,'-').replace(/[^\x20-\x7e]/g,'?');}
function escapePdf(s:string){return s.replace(/([\\()])/g,'\\$1');}
export function receiptPdf(lines:ReceiptLine[]):Uint8Array {
    const wrapped=lines.flatMap(line=>{const s=ascii(line.text);const url=/^https?:\/\/[^\s]+\/track-order#[a-f0-9]{64}$/.test(s)?s:undefined;const rows:string[]=[];for(let pos=0;pos<s.length;pos+=90)rows.push(s.slice(pos,pos+90));return (rows.length?rows:['']).map(text=>({text,bold:line.bold,url}));});
    const pages:ReceiptLine[][]=[];for(let i=0;i<wrapped.length||i===0;i+=42)pages.push(wrapped.slice(i,i+42));
    const objs:string[]=['<< /Type /Catalog /Pages 2 0 R >>','', '<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>','<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold >>'];
    const kids:number[]=[];
    for(const page of pages){const p=objs.length+1, stream=p+1;kids.push(p);const data=['0.04 0.22 0.29 rg','BT /F2 16 Tf 38 801 Td (WE CRAFT MEMORIES) Tj ET','0.12 0.17 0.21 rg',...page.map((l,i)=>`BT /${l.bold?'F2':'F1'} 9.5 Tf 38 ${769-i*17} Td (${escapePdf(l.text)}) Tj ET`),`BT /F1 9 Tf 38 28 Td (Private order receipt - page ${kids.length}) Tj ET`].join('\n');const annotations=page.flatMap((line,i)=>line.url?[`<< /Type /Annot /Subtype /Link /Rect [38 ${765-i*17} ${38+Math.min(90,line.text.length)*5.7} ${781-i*17}] /Border [0 0 0] /A << /S /URI /URI (${escapePdf(line.url)}) >> >>`]:[]);objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${stream} 0 R ${annotations.length?`/Annots [${annotations.join(' ')}]`:''} >>`,`<< /Length ${data.length} >>\nstream\n${data}\nendstream`);}
    objs[1]=`<< /Type /Pages /Count ${kids.length} /Kids [${kids.map(k=>`${k} 0 R`).join(' ')}] >>`;
    let pdf='%PDF-1.4\n';const offsets=[0];for(const [i,obj] of objs.entries()){offsets.push(pdf.length);pdf+=`${i+1} 0 obj\n${obj}\nendobj\n`;}
    const start=pdf.length;pdf+=`xref\n0 ${offsets.length}\n0000000000 65535 f \n${offsets.slice(1).map(o=>`${String(o).padStart(10,'0')} 00000 n \n`).join('')}trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF\n`;
    return new TextEncoder().encode(pdf);
}
export function downloadReceipt(lines:ReceiptLine[],orderNumber:string){const bytes=receiptPdf(lines);const blob=new Blob([new Uint8Array(bytes)],{type:'application/pdf'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`wecraft-order-${orderNumber.replace(/[^a-zA-Z0-9_-]/g,'')}.pdf`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
