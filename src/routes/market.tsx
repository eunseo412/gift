import { PixelIcon } from "@/components/farm/PixelIcon";
import { useEffect, useState, type ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Panel, SectionTitle } from "@/components/farm/pixel";
import { addToCart, fruitById, linePrice, placeOrder, setQty, totals, useMarket, type Order } from "@/lib/cart-store";
import { FREE_SHIP_OVER, FRUITS, won, type Fruit } from "@/lib/fruits";
import { fmtTime } from "@/lib/farm-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/market")({
  head: () => ({
    meta: [
      { title: "기프트(Gift) | 남도 마켓" },
      { name: "description", content: "전남 제철 과일을 산지에서 바로 받아보고, 기르고 싶은 작물도 구독하세요." },
      { property: "og:title", content: "기프트(Gift) | 남도 마켓" },
      { property: "og:description", content: "전남 제철 과일 산지직송과 작물 구독." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Market,
});

function Market() {
  const [tab, setTab] = useState<"fruit" | "crop">("fruit");
  const { cart } = useMarket();
  const showBar = tab === "fruit" && cart.length > 0;
  return (
    <div className={cn("space-y-5 px-4 pt-5", showBar && "pb-16")}>
      <div>
        <h1 className="text-2xl font-bold"><PixelIcon name="basket" size={28} className="mr-2 align-[-4px]" />남도 마켓</h1>
        <p className="text-sm font-bold text-muted-foreground">전남 제철 과일을 산지에서 바로</p>
      </div>
      <div className="grid grid-cols-2 gap-2" role="tablist" aria-label="마켓 메뉴">
        {([["fruit", "남도 과일"], ["crop", "작물 구독"]] as const).map(([k, l]) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            className={cn("pixel-border-sm pixel-press py-2 font-bold", tab === k ? "bg-primary text-primary-foreground" : "bg-card")}
          >
            {l}
          </button>
        ))}
      </div>
      {tab === "fruit" ? <FruitShop /> : <CropSubscribe />}
    </div>
  );
}

/* ------------------------------ 남도 과일 ------------------------------ */

function FruitShop() {
  const { cart, orders } = useMarket();
  const [only, setOnly] = useState(false);
  const [open, setOpen] = useState<Fruit | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const t = totals(cart);
  const list = only ? FRUITS.filter((f) => f.inSeason) : FRUITS;
  return (
    <>
      <Panel className="bg-accent p-3">
        <p className="flex items-center gap-2 font-bold"><PixelIcon name="truck" size={20} /> 산지직송 · {won(FREE_SHIP_OVER)} 이상 무료배송</p>
        <p className="mt-1 text-[11px] font-bold">예시 상품과 가격이에요 · 결제는 아직 연결 전이라 연습 주문으로만 접수돼요</p>
      </Panel>

      <div className="flex gap-2">
        {[false, true].map((v) => (
          <button key={String(v)} type="button" onClick={() => setOnly(v)} className={cn("border-2 border-foreground px-3 py-1 text-xs font-bold", only === v ? "bg-secondary" : "bg-card")}>
            {v ? "지금 제철" : "전체"}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {list.map((f) => (
          <button key={f.id} type="button" onClick={() => setOpen(f)} className={cn("pixel-border-sm pixel-press relative bg-card p-3 text-left", f.soldOut && "opacity-70")}>
            {f.inSeason && <span className="absolute right-2 top-2 border-2 border-foreground bg-leaf px-1 text-[10px] font-bold text-primary-foreground">제철</span>}
            {f.soldOut && <span className="absolute right-2 top-2 border-2 border-foreground bg-muted px-1 text-[10px] font-bold">품절</span>}
            <PixelIcon name={f.icon} size={40} />
            <p className="mt-1 font-bold">{f.name}</p>
            <p className="text-[11px] font-bold text-muted-foreground">{f.region} · {f.options[0]!.label}</p>
            <p className="mt-1 text-sm font-bold">{won(f.options[0]!.price)}{f.options.length > 1 && "~"}</p>
          </button>
        ))}
      </div>

      {orders.length > 0 && (
        <div>
          <SectionTitle><PixelIcon name="box" /> 주문 내역</SectionTitle>
          <Panel className="space-y-3">
            {orders.map((o) => (
              <div key={o.id} className="border-b-2 border-dashed border-muted pb-2 text-sm font-bold last:border-0 last:pb-0">
                <p className="flex justify-between"><span>{o.id}</span><span className="text-primary">{won(o.total)}</span></p>
                <p className="text-[11px] text-muted-foreground">{fmtTime(o.created_at)} · {o.lines.map((l) => `${l.name} ${l.optionLabel} ×${l.qty}`).join(", ")}</p>
                <p className="text-[11px] text-muted-foreground">연습 주문 · 실제 배송되지 않아요</p>
              </div>
            ))}
          </Panel>
        </div>
      )}

      {cart.length > 0 && (
        <div className="fixed bottom-[66px] left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 px-3">
          <button type="button" onClick={() => setCartOpen(true)} className="pixel-border flex w-full items-center justify-between bg-primary px-4 py-3 font-bold text-primary-foreground">
            <span className="flex items-center gap-2"><PixelIcon name="basket" size={20} /> 장바구니 {t.count}개</span>
            <span>{won(t.total)} · 주문하기</span>
          </button>
        </div>
      )}

      {open && <FruitSheet fruit={open} onClose={() => setOpen(null)} />}
      {cartOpen && <CartSheet onClose={() => setCartOpen(false)} />}
    </>
  );
}

function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-foreground/40" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()} className="pixel-border max-h-[88vh] w-full max-w-[430px] overflow-y-auto bg-card p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="text-lg font-bold">{title}</p>
          <button type="button" onClick={onClose} className="border-2 border-foreground px-2 py-0.5 text-xs font-bold">닫기</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Qty({ value, onChange, min = 1 }: { value: number; onChange: (n: number) => void; min?: number }) {
  return (
    <div className="flex items-center border-2 border-foreground">
      <button type="button" aria-label="수량 줄이기" onClick={() => onChange(Math.max(min, value - 1))} className="h-8 w-8 font-bold">-</button>
      <span className="w-8 text-center text-sm font-bold" aria-live="polite">{value}</span>
      <button type="button" aria-label="수량 늘리기" onClick={() => onChange(Math.min(20, value + 1))} className="h-8 w-8 font-bold">+</button>
    </div>
  );
}

function FruitSheet({ fruit: f, onClose }: { fruit: Fruit; onClose: () => void }) {
  const [opt, setOpt] = useState(0);
  const [qty, setQ] = useState(1);
  const price = f.options[opt]!.price * qty;
  const add = () => {
    addToCart(f.id, opt, qty);
    toast.success(`${f.name} ${f.options[opt]!.label} ${qty}개를 담았어요`);
    onClose();
  };
  return (
    <Sheet title={f.name} onClose={onClose}>
      <div className="flex items-center gap-3">
        <span className="pixel-border-sm flex h-16 w-16 shrink-0 items-center justify-center bg-secondary"><PixelIcon name={f.icon} size={44} /></span>
        <div>
          <p className="text-xs font-bold text-muted-foreground">{f.region} 산지직송</p>
          <p className="text-sm font-bold">{f.desc}</p>
        </div>
      </div>
      {f.soldOut ? (
        <p className="pixel-border-sm mt-4 bg-muted p-3 text-center font-bold">지금은 품절이에요 · {f.soldOut}</p>
      ) : (
        <>
          <p className="mb-1 mt-4 text-sm font-bold">옵션</p>
          <div className="grid gap-2">
            {f.options.map((o, i) => (
              <button key={o.label} type="button" onClick={() => setOpt(i)} className={cn("pixel-border-sm flex justify-between p-2 text-sm font-bold", opt === i ? "bg-secondary" : "bg-background")}>
                <span>{o.label}</span><span>{won(o.price)}</span>
              </button>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between">
            <Qty value={qty} onChange={setQ} />
            <p className="text-xl font-bold text-primary">{won(price)}</p>
          </div>
          <button type="button" onClick={add} className="pixel-border-sm pixel-press mt-4 w-full bg-primary py-3 font-bold text-primary-foreground">
            <PixelIcon name="basket" size={18} className="mr-1 align-[-3px]" />장바구니 담기
          </button>
        </>
      )}
    </Sheet>
  );
}

const PAYS = ["신용·체크카드", "카카오페이", "무통장입금"];
const PHONE = /^01[016789]-?\d{3,4}-?\d{4}$/;

function CartSheet({ onClose }: { onClose: () => void }) {
  const { cart } = useMarket();
  const [step, setStep] = useState<"cart" | "pay" | "done">("cart");
  const [done, setDone] = useState<Order | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", addr: "", memo: "" });
  const [pay, setPay] = useState(PAYS[0]!);
  const [tried, setTried] = useState(false);
  const t = totals(cart);
  const errors = {
    name: !form.name.trim() ? "받는 분 이름을 적어주세요" : "",
    phone: !PHONE.test(form.phone.trim()) ? "휴대폰 번호를 확인해주세요 (예: 010-1234-5678)" : "",
    addr: form.addr.trim().length < 5 ? "배송 주소를 적어주세요" : "",
  };
  const ok = !errors.name && !errors.phone && !errors.addr;
  const submit = () => {
    setTried(true);
    if (!ok) return;
    setDone(placeOrder(form.name.trim(), pay));
    setStep("done");
  };
  const field = (k: keyof typeof form, label: string, ph: string, type = "text") => (
    <label className="block">
      <span className="text-xs font-bold">{label}</span>
      <input
        type={type}
        value={form[k]}
        onChange={(e) => setForm({ ...form, [k]: e.target.value })}
        placeholder={ph}
        className="mt-0.5 w-full border-2 border-foreground bg-background p-2 text-base font-bold outline-none focus-visible:outline-[3px] focus-visible:outline-primary"
      />
      {tried && k !== "memo" && errors[k as "name" | "phone" | "addr"] && (
        <span className="text-[11px] font-bold text-destructive">{errors[k as "name" | "phone" | "addr"]}</span>
      )}
    </label>
  );

  if (step === "done" && done) {
    return (
      <Sheet title="주문 완료" onClose={onClose}>
        <div className="text-center">
          <PixelIcon name="gift" size={48} />
          <p className="mt-2 text-lg font-bold">주문이 접수됐어요</p>
          <p className="text-xs font-bold text-muted-foreground">주문번호 {done.id}</p>
        </div>
        <div className="mt-4 space-y-1 border-y-2 border-dashed border-muted py-2 text-sm font-bold">
          {done.lines.map((l) => (
            <p key={`${l.fruitId}-${l.option}`} className="flex justify-between"><span>{l.name} {l.optionLabel} ×{l.qty}</span><span>{won(l.price * l.qty)}</span></p>
          ))}
          <p className="flex justify-between text-primary"><span>결제 금액 ({done.pay})</span><span>{won(done.total)}</span></p>
        </div>
        <p className="mt-3 text-[11px] font-bold text-muted-foreground">연습 주문이라 실제 결제와 배송은 되지 않아요. 주문 내역은 마켓 아래에서 볼 수 있어요.</p>
        <button type="button" onClick={onClose} className="pixel-border-sm pixel-press mt-4 w-full bg-primary py-3 font-bold text-primary-foreground">계속 둘러보기</button>
      </Sheet>
    );
  }

  return (
    <Sheet title={step === "cart" ? "장바구니" : "주문하기"} onClose={onClose}>
      {cart.length === 0 ? (
        <p className="text-sm font-bold text-muted-foreground">장바구니가 비었어요.</p>
      ) : step === "cart" ? (
        <div className="space-y-3">
          {cart.map((l, i) => {
            const f = fruitById(l.fruitId)!;
            return (
              <div key={`${l.fruitId}-${l.option}`} className="flex items-center gap-2 border-b-2 border-dashed border-muted pb-3">
                <PixelIcon name={f.icon} size={32} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold">{f.name}</p>
                  <p className="text-[11px] font-bold text-muted-foreground">{f.options[l.option]!.label}</p>
                  <p className="text-sm font-bold">{won(linePrice(l))}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Qty value={l.qty} onChange={(n) => setQty(i, n)} />
                  <button type="button" onClick={() => setQty(i, 0)} className="text-[11px] font-bold underline">삭제</button>
                </div>
              </div>
            );
          })}
          <Summary t={t} />
          <button type="button" onClick={() => setStep("pay")} className="pixel-border-sm pixel-press w-full bg-primary py-3 font-bold text-primary-foreground">{won(t.total)} 주문하기</button>
        </div>
      ) : (
        <form
          className="space-y-3"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          {field("name", "받는 분", "홍길동")}
          {field("phone", "휴대폰 번호", "010-1234-5678", "tel")}
          {field("addr", "배송 주소", "전남 나주시 ○○로 12, 101동 202호")}
          {field("memo", "배송 메모 (선택)", "문 앞에 놓아주세요")}
          <div>
            <p className="text-xs font-bold">결제 수단</p>
            <div className="mt-1 grid grid-cols-3 gap-2">
              {PAYS.map((p) => (
                <button key={p} type="button" onClick={() => setPay(p)} aria-pressed={pay === p} className={cn("pixel-border-sm px-1 py-2 text-[11px] font-bold", pay === p ? "bg-secondary" : "bg-background")}>{p}</button>
              ))}
            </div>
          </div>
          <Summary t={t} />
          <p className="text-[11px] font-bold text-muted-foreground">결제는 아직 연결 전이에요. 카드 정보는 받지 않고 연습 주문으로만 접수돼요.</p>
          <div className="grid grid-cols-[auto_1fr] gap-2">
            <button type="button" onClick={() => setStep("cart")} className="pixel-border-sm bg-background px-3 py-3 text-sm font-bold">이전</button>
            <button type="submit" className="pixel-border-sm pixel-press bg-primary py-3 font-bold text-primary-foreground">{won(t.total)} 결제하기 (연습)</button>
          </div>
        </form>
      )}
    </Sheet>
  );
}

function Summary({ t }: { t: ReturnType<typeof totals> }) {
  return (
    <div className="space-y-1 text-sm font-bold">
      <p className="flex justify-between"><span>상품 금액</span><span>{won(t.subtotal)}</span></p>
      <p className="flex justify-between"><span>배송비</span><span>{t.shipping ? won(t.shipping) : "무료"}</span></p>
      {t.shipping > 0 && <p className="text-[11px] text-muted-foreground">{won(FREE_SHIP_OVER - t.subtotal)} 더 담으면 무료배송</p>}
      <p className="flex justify-between border-t-2 border-dashed border-muted pt-1 text-lg"><span>합계</span><span className="text-primary">{won(t.total)}</span></p>
    </div>
  );
}

/* ------------------------------ 작물 구독 (unchanged) ------------------------------ */

const CROPS = [
  { name: "방울토마토", icon: "tomato" as const, diff: 2, days: 90, yield: "8~10kg", price: 29000, desc: "수확의 재미가 쏠쏠한 국민 작물. LED 조명 아래서 빨갛게 익어가는 모습을 매일 감상할 수 있어요.", tag: "초보 파머 추천!" },
  { name: "설향 딸기", icon: "strawberry" as const, diff: 4, days: 120, yield: "3~5kg", price: 39000, desc: "달콤한 향이 가득한 겨울 딸기. 꽃부터 열매까지 섬세하게 돌봐야 해요.", tag: "달콤함 1등" },
  { name: "취청 오이", icon: "cucumber" as const, diff: 1, days: 60, yield: "12~15개", price: 24000, desc: "쑥쑥 자라는 속도가 눈에 보여요. 가장 빨리 수확할 수 있어요.", tag: "가장 빠른 수확" },
  { name: "머스크 멜론", icon: "melon" as const, diff: 5, days: 100, yield: "2~3통", price: 45000, desc: "그물무늬가 생기는 순간이 짜릿한 고급 작물. 고수 파머에게 추천해요.", tag: "고수 도전" },
];

function CropSubscribe() {
  const [sel, setSel] = useState(0);
  const [size, setSize] = useState(1);
  const c = CROPS[sel] ?? CROPS[0]!;
  const price = c.price * size;
  return (
    <>
      <p className="text-sm font-bold text-muted-foreground">기르고 싶은 작물을 골라보세요</p>
      <div className="grid grid-cols-2 gap-3">
        {CROPS.map((x, i) => (
          <button key={x.name} type="button" onClick={() => setSel(i)} className={cn("pixel-border-sm pixel-press p-3 text-left", sel === i ? "bg-accent" : "bg-card")}>
            <PixelIcon name={x.icon} size={36} />
            <p className="font-bold">{x.name}</p>
            <p className="flex gap-0.5" aria-label={`난이도 ${x.diff}/5`}>{[1, 2, 3, 4, 5].map((k) => <PixelIcon key={k} name="star" size={12} className={k > x.diff ? "opacity-25" : ""} />)}</p>
            <p className="text-xs font-bold text-muted-foreground">{x.days}일 · {x.yield}</p>
            <p className="mt-1 text-sm font-bold">월 {x.price.toLocaleString()}원~</p>
          </button>
        ))}
      </div>
      <div>
        <SectionTitle><PixelIcon name="list" /> 구독 플랜</SectionTitle>
        <Panel className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-2 text-lg font-bold"><PixelIcon name={c.icon} size={24} /> {c.name}</p>
            <span className="border-2 border-foreground bg-accent px-2 text-xs font-bold">{c.tag}</span>
          </div>
          <p className="text-xs font-bold text-muted-foreground">재배 {c.days}일 · 예상 수확 {c.yield}</p>
          <p className="text-sm font-bold">{c.desc}</p>
          <div className="grid grid-cols-2 gap-2">
            {[1, 2].map((n) => (
              <button key={n} type="button" onClick={() => setSize(n)} className={cn("pixel-border-sm p-2 text-left", size === n ? "bg-secondary" : "bg-background")}>
                <p className="font-bold">{n}평 ({(n * 3.3).toFixed(1)}㎡)</p>
                <p className="text-[11px] font-bold text-muted-foreground">{n === 1 ? "1~2인 가구 추천" : "가족·선물용 추천"}</p>
              </button>
            ))}
          </div>
          <div className="flex items-end justify-between border-t-2 border-dashed border-muted pt-2">
            <span className="text-sm font-bold">월 구독료</span>
            <span className="text-2xl font-bold text-primary">{price.toLocaleString()}원</span>
          </div>
          <button type="button" onClick={() => toast.success(`${c.name} 구독 신청이 접수됐어요!`)} className="pixel-border-sm pixel-press w-full bg-primary py-3 font-bold text-primary-foreground">
            <PixelIcon name="sprout" size={18} className="mr-1 align-[-3px]" />구독 신청하기
          </button>
        </Panel>
      </div>
      <Panel>
        <p className="mb-2 font-bold"><PixelIcon name="gift" size={18} className="mr-1 align-[-3px]" />모든 구독에 포함돼요</p>
        <ul className="space-y-1 text-sm font-bold">
          <li className="flex items-center gap-1.5"><PixelIcon name="robot" size={16} />IoT 자동관리 + AI 재배 추천</li>
          <li className="flex items-center gap-1.5"><PixelIcon name="camera" size={16} />24시간 실시간 CCTV</li>
          <li className="flex items-center gap-1.5"><PixelIcon name="truck" size={16} />수확물 무료배송 (월 1회)</li>
        </ul>
      </Panel>
    </>
  );
}
