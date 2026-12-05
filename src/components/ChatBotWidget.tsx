'use client';
import { useEffect, useState } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';

type Flow = { id: string; buttonLabel: string; replyText: string; action?: 'order'|'whatsapp'|'manychat'|'none' };

const DEFAULT_FLOWS: Flow[] = [
  { id:'1', buttonLabel:'أريد طلب المنتج', replyText:'ممتاز! انتقل إلى نموذج الطلب أسفل الصفحة.', action:'order' },
  { id:'2', buttonLabel:'السعر والباقات', replyText:'لدينا باقات 1x، 2x (الأكثر شعبية)، 3x (أفضل قيمة + شحن مجاني).', action:'none' },
  { id:'3', buttonLabel:'تواصل عبر واتساب', replyText:'سيتم تحويلك إلى واتساب.', action:'whatsapp' },
  { id:'4', buttonLabel:'الشحن والدفع', replyText:'الدفع عند الاستلام. شحن 24-48 ساعة.', action:'none' },
];

const KEYWORD_ANSWERS: { keys: string[]; text: string; buttons?: { label: string; action: string }[] }[] = [
  { keys: ['سعر', 'price'], text: 'الأسعار: باقة 1x، 2x (الأكثر شعبية)، 3x (أفضل قيمة + شحن مجاني). اضغط "اطلب من داخل الشات" للطلب.', buttons: [{ label: 'اطلب من داخل الشات', action: 'checkout' }] },
  { keys: ['شحن', 'delivery', 'توصيل'], text: 'الشحن 24-48 ساعة. الدفع عند الاستلام. شحن مجاني لباقة 3x.', buttons: [{ label: 'اطلب من داخل الشات', action: 'checkout' }] },
  { keys: ['خصم', 'discount', 'كوبون'], text: 'احصل على خصم 10% فوري! أدخل رقمك للحصول على كوبون CHAT10.', buttons: [{ label: 'احصل على خصم 10% فوري', action: 'coupon' }] },
  { keys: ['ضمان', 'warranty', 'ضمانة'], text: 'ضمان استرجاع 14 يوماً + ضمان الجودة. ثقتك هي أولاً.', buttons: [{ label: 'اطلب من داخل الشات', action: 'checkout' }] },
  { keys: ['طلب', 'order', 'اطلب'], text: 'لنقم بطلبك! اضغط "اطلب من داخل الشات" وسنجمع البيانات.', buttons: [{ label: 'اطلب من داخل الشات', action: 'checkout' }] },
];

type Msg = { from: 'bot'|'user'; text: string; buttons?: { label: string; action: string }[] };

export default function ChatBotWidget({ settings, product, onPrefillPhone }: { settings: any; product: any; onPrefillPhone?: (phone: string) => void }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [lead, setLead] = useState('');
  const [unread, setUnread] = useState(true);
  const [input, setInput] = useState('');
  const [checkout, setCheckout] = useState<{ step: number; data: Record<string,string> } | null>(null);
  const flows: Flow[] = (settings?.chatFlows && settings.chatFlows.length) ? settings.chatFlows : DEFAULT_FLOWS;
  const storeName = settings?.storeName || 'المتجر';
  const welcome = settings?.chatWelcomeMessage || 'مرحباً! كيف يمكنني مساعدتك اليوم؟';

  useEffect(() => {
    if (open && msgs.length === 0) setMsgs([{ from:'bot', text: welcome }]);
  }, [open]);

  function pushBot(text: string, buttons?: { label: string; action: string }[]) {
    setMsgs(m => [...m, { from:'bot', text, buttons }]);
  }

  function handleFlow(f: Flow) {
    setMsgs(m => [...m, { from:'user', text: f.buttonLabel }, { from:'bot', text: f.replyText }]);
    if (f.action === 'order') { setTimeout(() => { const el = document.getElementById('order-form'); el?.scrollIntoView({ behavior:'smooth' }); setOpen(false); }, 600); }
    if (f.action === 'whatsapp' && settings?.whatsappNumber) { window.open(`https://wa.me/${settings.whatsappNumber}`, '_blank'); }
    if (f.action === 'manychat' && settings?.manychatRefUrl) { window.open(settings.manychatRefUrl, '_blank'); }
  }

  function handleKeyword(text: string) {
    const lower = text.toLowerCase();
    for (const k of KEYWORD_ANSWERS) {
      if (k.keys.some(key => lower.includes(key) || text.includes(key))) {
        pushBot(k.text, k.buttons);
        return true;
      }
    }
    return false;
  }

  function handleAction(action: string) {
    if (action === 'coupon') {
      pushBot('أدخل رقم هاتفك للحصول على خصم 10%:');
      setCheckout({ step: -1, data: {} }); // coupon mode
    } else if (action === 'checkout') {
      setCheckout({ step: 0, data: {} });
      pushBot('لنبدأ الطلب! ما اسمك؟');
    }
  }

  async function submitCouponPhone(phone: string) {
    try {
      await fetch('/api/chat/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone, product: product?.title }) });
    } catch {}
    (window as any).__matagerTrack?.('Lead');
    onPrefillPhone?.(phone);
    setCheckout(null);
    pushBot('تم! كود الخصم الخاص بك: CHAT10 🎉');
  }

  async function submitCheckoutStep(value: string) {
    if (!checkout) return;
    if (checkout.step === -1) {
      await submitCouponPhone(value);
      return;
    }
    const fields = ['customerName', 'phone', 'governorate', 'address'];
    const labels = ['الاسم', 'الهاتف', 'المحافظة', 'العنوان'];
    const next = { ...checkout, data: { ...checkout.data, [fields[checkout.step]]: value } };
    if (checkout.step < 3) {
      setCheckout({ step: checkout.step + 1, data: next.data });
      pushBot(`تم. ${labels[checkout.step + 1]}؟`);
      return;
    }
    // submit
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: next.data.customerName,
          phone: next.data.phone,
          governorate: next.data.governorate,
          address: next.data.address,
          qty: 1,
        }),
      });
      const json = await res.json();
      setCheckout(null);
      if (json?.orderNumber) pushBot(`تم الطلب! رقم طلبك: ${json.orderNumber} 🎉`);
      else pushBot('حدث خطأ، حاول مرة أخرى.');
    } catch {
      setCheckout(null);
      pushBot('حدث خطأ، حاول مرة أخرى.');
    }
  }

  function sendUser(text: string) {
    if (!text.trim()) return;
    setMsgs(m => [...m, { from:'user', text }]);
    if (checkout) {
      submitCheckoutStep(text);
      setInput('');
      return;
    }
    if (!handleKeyword(text)) {
      pushBot('كيف يمكنني مساعدتك؟ جرب: سعر، شحن، خصم، ضمان، طلب.');
    }
    setInput('');
  }

  async function submitLead(e: React.FormEvent) {
    e.preventDefault();
    if (!lead.trim()) return;
    (window as any).__matagerTrack?.('Lead', { content_name: product?.title });
    onPrefillPhone?.(lead);
    setMsgs(m => [...m, { from:'user', text: `رقمي: ${lead}` }, { from:'bot', text: 'تم حفظ رقمك! سنتواصل معك قريباً.' }]);
    setLead('');
  }

  return (
    <>
      {!open && (
        <button onClick={() => { setOpen(true); setUnread(false); }} className="fixed bottom-6 left-6 z-50 w-14 h-14 rounded-full bg-blue-600 text-white shadow-lg flex items-center justify-center hover:scale-105 transition">
          <MessageCircle size={26} />
          {unread && <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 animate-pulse" />}
        </button>
      )}
      {open && (
        <div dir="rtl" className="fixed bottom-6 left-6 z-50 w-80 max-w-[calc(100vw-2rem)] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden">
          <div className="bg-blue-600 text-white p-3 flex items-center justify-between">
            <div>
              <div className="font-bold">{storeName}</div>
              <div className="text-xs flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-400 inline-block" /> متصل الآن</div>
            </div>
            <button onClick={() => setOpen(false)}><X size={20} /></button>
          </div>
          <div className="p-3 h-64 overflow-y-auto space-y-2 bg-gray-50">
            {msgs.map((m,i) => (
              <div key={i} className="space-y-1">
                <div className={`max-w-[80%] px-3 py-2 rounded-xl text-sm ${m.from==='bot' ? 'bg-white shadow text-gray-800' : 'bg-blue-600 text-white mr-auto'}`}>{m.text}</div>
                {m.buttons && (
                  <div className="flex flex-wrap gap-2">
                    {m.buttons.map((b,bi) => (
                      <button key={bi} onClick={() => handleAction(b.action)} className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-full hover:bg-blue-100">{b.label}</button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div className="flex flex-wrap gap-2 mt-2">
              {flows.map(f => <button key={f.id} onClick={() => handleFlow(f)} className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-full hover:bg-blue-100">{f.buttonLabel}</button>)}
            </div>
          </div>
          <form onSubmit={(e)=>{e.preventDefault(); sendUser(input);}} className="p-3 border-t flex gap-2">
            <input value={input} onChange={e=>setInput(e.target.value)} placeholder="اكتب رسالتك..." className="flex-1 border rounded-lg px-3 py-2 text-sm" />
            <button type="submit" className="bg-blue-600 text-white px-3 rounded-lg"><Send size={16} /></button>
          </form>
          <form onSubmit={submitLead} className="p-2 border-t flex gap-2">
            <input value={lead} onChange={e=>setLead(e.target.value)} placeholder="اطلب عبر الشات / اترك رقمك" className="flex-1 border rounded-lg px-3 py-2 text-sm" />
            <button type="submit" className="bg-blue-600 text-white px-3 rounded-lg"><Send size={16} /></button>
          </form>
        </div>
      )}
    </>
  );
}
