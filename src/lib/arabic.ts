import type { PageId } from './routes';
const serviceNames: Record<string,string> = {
  'dental-fillings':'حشوات الأسنان','teeth-whitening':'تبييض الأسنان','oral-surgery':'جراحة الفم',
  'dental-implants':'زراعة الأسنان','invisalign':'إنفزلاين'
};
const doctorNames: Record<string,string> = {
  'doctor-layla-hassan':'د. ليلى حسن','doctor-omar-kareem':'د. عمر كريم',
  'doctor-maya-rahal':'د. مايا رحال','doctor-rashid-al-noor':'د. راشد النور',
  'doctor-sana-mehta':'د. سنا ميهتا','doctor-tariq-haddad':'د. طارق حداد'
};
const serviceDescriptions: Record<string,string> = {
  'dental-fillings':'ترميمات بلون الأسنان لعلاج التسوس والكسور الصغيرة مع الحفاظ على بنية السن السليمة.',
  'teeth-whitening':'خطة تبييض بإشراف طبيب الأسنان تراعي لون أسنانك الحالي وحساسيتها والنتيجة التي ترغب بها.',
  'oral-surgery':'تقييم دقيق وخطة واضحة للخلع والإجراءات الجراحية الأخرى، مع إرشادات عملية للعناية بعد العلاج.',
  'dental-implants':'تخطيط علاجي لتعويض سن واحد أو عدة أسنان، مع مراعاة صحة العظم واللثة ووظيفة الأسنان.',
  'invisalign':'تقويم شفاف بخطة رقمية مصممة لحالات التقويم المناسبة للبالغين والمراهقين.'
};
const nav = `<nav class="arabic-nav" aria-label="القائمة الرئيسية"><a href="/ar/">الرئيسية</a><a href="/ar/services">الخدمات</a><a href="/ar/about">من نحن</a><a href="/ar/contact">تواصل معنا</a></nav>`;
const link = (path:string,label:string) => `<a class="button" href="/ar/${path}">${label}</a>`;
const card = (path:string,title:string,description:string) => `<article class="service-card"><div><h2>${title}</h2><p>${description}</p></div><a class="card-link" href="/ar/${path}">اعرف المزيد ←</a></article>`;
export function arabicPage(id:PageId) {
  let title = 'ناكر لطب الأسنان';
  let main = '';
  if (id === 'index') {
    title = 'ناكر لطب الأسنان في وسط مدينة دبي';
    main = `<section class="ar-hero"><img src="/assets/images/hero-smile.webp" alt="ابتسامة طبيعية"><div><h1>ابتسامتك تبدأ بعناية تفهمك.</h1><p>رعاية أسنان مدروسة في وسط مدينة دبي، تناسب احتياجاتك وراحتك وأسلوب حياتك.</p>${link('booking','احجز موعداً')}</div></section><section class="ar-section"><h2>رعاية تبدأ بالاستماع إليك</h2><p>من الاستشارة الأولى إلى آخر خطوة في العلاج، نوضح لك الخيارات ونمنحك الوقت لطرح أسئلتك.</p></section><section class="ar-section"><h2>خدماتنا</h2><div class="service-grid">${Object.entries(serviceNames).map(([key,name])=>card(key,name,serviceDescriptions[key])).join('')}</div></section><section class="ar-section"><h2>فريقنا</h2><p>تعرّف على أطباء الأسنان الذين يعتنون بصحة أسنانك وراحتك.</p>${link('about','تعرّف علينا')}</section>`;
  } else if (id === 'services') {
    title = 'خدمات طب الأسنان | ناكر';
    main = `<section class="ar-intro"><h1>رعاية تناسب كل ابتسامة</h1><p>خدمات وقائية وترميمية وتجميلية وجراحية ضمن خطة علاجية واضحة تناسب احتياجاتك.</p></section><section class="ar-section"><h2>خدماتنا</h2><div class="service-grid">${Object.entries(serviceNames).map(([key,name])=>card(key,name,serviceDescriptions[key])).join('')}</div></section><section class="ar-section"><h2>لست متأكداً من الخدمة المناسبة؟</h2><p>احجز فحصاً للأسنان ليتعرّف الطبيب على احتياجاتك ويشرح لك الخيارات المتاحة.</p>${link('booking','احجز فحصاً')}</section>`;
  } else if (serviceNames[id]) {
    title = `${serviceNames[id]} | ناكر`;
    main = `<section class="ar-intro"><p><a href="/ar/services">الخدمات</a></p><h1>${serviceNames[id]}</h1><p>${serviceDescriptions[id]}</p>${link(`booking?service=${id}`,'احجز استشارة')}</section><section class="ar-section"><h2>ماذا تتوقع خلال زيارتك؟</h2><p>يبدأ العلاج بمناقشة ما يزعجك وفحص أسنانك. يشرح لك الطبيب الخيارات المناسبة، والخطوات المتوقعة، والتكاليف قبل بدء العلاج.</p></section><section class="ar-section"><h2>خطة تناسب حالتك</h2><p>تختلف النتائج والمدة من شخص لآخر. يحدد طبيب الأسنان مدى ملاءمة العلاج بعد التقييم السريري.</p>${link('contact','اطرح سؤالاً')}</section>`;
  } else if (id === 'about') {
    title = 'من نحن | ناكر';
    main = `<section class="ar-intro"><h1>العناية تبدأ بالاستماع</h1><p>نجمع بين طب الأسنان الوقائي والترميمي والتجميلي في عيادة هادئة بوسط مدينة دبي.</p></section><section class="ar-section"><h2>أسلوبنا في الرعاية</h2><p>نشرح ما نلاحظه خلال الفحص، والخيارات المتاحة، والمدة والتكاليف المتوقعة، حتى تتمكن من اتخاذ قرار واضح ومريح.</p></section><section class="ar-section"><h2>أطباؤنا</h2><div class="service-grid">${Object.entries(doctorNames).map(([key,name])=>card(key,name,'تعرّف على الطبيب وخبرته ومجالات اهتمامه.')).join('')}</div></section>`;
  } else if (doctorNames[id]) {
    title = `${doctorNames[id]} | ناكر`;
    main = `<section class="ar-intro"><h1>${doctorNames[id]}</h1><p>تعرّف على فريق ناكر لطب الأسنان في وسط مدينة دبي.</p>${link(`booking?doctor=${id.split('-')[1]}`,'احجز موعداً')}</section><section class="ar-section"><h2>رعاية تتمحور حولك</h2><p>يستمع فريقنا إلى ما يهمك ويشرح لك الخيارات والخطوات القادمة بوضوح.</p></section>`;
  } else if (id === 'contact') {
    title = 'تواصل معنا | ناكر';
    main = `<section class="ar-intro"><h1>تواصل مع فريقنا</h1><p>يسعدنا الإجابة عن أسئلتك ومساعدتك في التخطيط لزيارتك.</p></section><section class="ar-section"><h2>بيانات التواصل</h2><p>شارع الشيخ محمد بن راشد، وسط مدينة دبي، الإمارات العربية المتحدة</p><p><a href="tel:+97145550188">+971 4 555 0188</a></p><p><a href="mailto:hello@nacredental.ae">hello@nacredental.ae</a></p>${link('booking','احجز موعداً')}</section>`;
  } else if (id === 'booking') {
    title = 'احجز موعداً | ناكر';
    main = `<section class="ar-intro"><h1>اطلب موعداً</h1><p>اتصل بنا أو راسلنا لترتيب زيارة مناسبة لك. يؤكد فريق العيادة الموعد بعد استلام طلبك.</p></section><section class="ar-section"><h2>تحدث مع فريقنا</h2><p><a href="tel:+97145550188">+971 4 555 0188</a></p><p><a href="mailto:hello@nacredental.ae">hello@nacredental.ae</a></p></section>`;
  } else if (id === 'privacy-policy') {
    title = 'سياسة الخصوصية | ناكر';
    main = `<section class="ar-intro"><h1>سياسة الخصوصية</h1><p>توضح هذه الصفحة كيفية التعامل مع المعلومات التي ترسلها إلينا عبر الموقع عند التواصل معنا أو طلب موعد.</p></section><section class="ar-section"><h2>الاستفسارات والطلبات</h2><p>للاستفسار عن بياناتك أو طلب تعديلها، تواصل مع العيادة عبر <a href="mailto:hello@nacredental.ae">hello@nacredental.ae</a>. يُرجى مراجعة النسخة الإنجليزية للحصول على التفاصيل الكاملة حتى تُعتمد الترجمة القانونية العربية.</p></section>`;
  } else {
    title = 'الشروط والأحكام | ناكر';
    main = `<section class="ar-intro"><h1>الشروط والأحكام</h1><p>المعلومات الواردة في هذا الموقع للتوعية العامة، ولا تحل محل التقييم السريري الفردي.</p></section><section class="ar-section"><h2>المواعيد والعلاج</h2><p>تخضع طلبات المواعيد لتأكيد العيادة. يحدد طبيب الأسنان ملاءمة العلاج بعد الفحص. يُرجى مراجعة النسخة الإنجليزية للحصول على التفاصيل الكاملة حتى تُعتمد الترجمة القانونية العربية.</p></section>`;
  }
  return {title, html:`<a class="skip-link" href="#main">انتقل إلى المحتوى</a><header class="page-header ar-header"><a class="page-logo" href="/ar/" aria-label="ناكر - الرئيسية">nacre</a>${nav}<a class="header-book" href="/ar/booking">احجز زيارة</a></header><main id="main" class="ar-main">${main}</main><footer class="page-footer ar-footer"><a class="footer-logo" href="/ar/">nacre</a><div class="footer-column"><strong>استكشف</strong><a href="/ar/">الرئيسية</a><a href="/ar/services">الخدمات</a><a href="/ar/about">من نحن</a><a href="/ar/contact">تواصل معنا</a></div><div class="footer-column"><strong>تواصل معنا</strong><span>وسط مدينة دبي، الإمارات</span><a href="tel:+97145550188">+971 4 555 0188</a><a href="mailto:hello@nacredental.ae">hello@nacredental.ae</a></div><p class="footer-legal">© 2026 ناكر لطب الأسنان. <a href="/ar/privacy-policy">سياسة الخصوصية</a> · <a href="/ar/terms-and-conditions">الشروط والأحكام</a></p></footer>`};
}
