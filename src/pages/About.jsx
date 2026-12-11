import BrandLockup from "../components/BrandLockup";
import { STORE, HOURS_TEXT } from "../lib/store";
import { ASSETS } from "../lib/assets";

export default function About() {
  return (
    <div className="min-h-screen" style={{backgroundColor: '#F4F6FA'}}>
      {/* Hero Section */}
      <section className="relative py-8 lg:py-10 overflow-hidden" style={{background: 'linear-gradient(135deg, #0E2647 0%, #08182E 100%)'}}>
        <div className="absolute inset-0 opacity-20">
          <img src={ASSETS.shopFront} alt="" className="w-full h-full object-cover" />
        </div>
        <div className="absolute inset-0" style={{background: 'linear-gradient(to right, rgba(8,24,46,0.94) 0%, rgba(8,24,46,0.74) 100%)'}} />
        <div className="relative max-w-7xl mx-auto px-4 lg:px-6">
          <div className="flex flex-col lg:flex-row items-center gap-6 lg:gap-12">
            <div className="flex-1 text-center lg:text-left">
              <span className="inline-block px-4 py-1.5 text-xs font-semibold rounded-full mb-6" style={{backgroundColor: 'rgba(14,38,71,0.2)', color: '#F5A218'}}>
                Est. Since 2021
              </span>
              <h1 className="text-2xl lg:text-3xl font-semibold mb-4 text-white leading-tight">
                Sadaat Electrical Store
              </h1>
              <p className="text-base text-mist max-w-lg mx-auto lg:mx-0">
                An electrical store in Saidu Sharif, serving homes and businesses since 2021.
              </p>
            </div>
            <div className="shrink-0">
              <span className="inline-flex items-center justify-center rounded-xl bg-white p-4 sm:p-5">
                <BrandLockup iconClass="h-14 sm:h-16" wordmarkClass="w-48 sm:w-60" gapClass="gap-3" />
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* What We Do */}
      <section className="section-y">
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <div className="text-center mb-5 sm:mb-8">
            <span className="text-xs font-semibold mb-3 block" style={{color: '#0E2647'}}>What We Do</span>
            <h2 className="section-title" style={{color: '#0E2647'}}>Meeting All Your Electrical Needs</h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12 items-center">
            <div className="space-y-4 lg:space-y-6">
              <p className="text-base leading-relaxed" style={{color: '#4b5563'}}>
                We are here to meet all your electrical items needs â€” from light bulbs and LED fixtures to sockets, switches, wires, fans, and home appliances. Whether you're building a new home, renovating, or just need a simple repair, we've got you covered.
              </p>
              <p className="text-base leading-relaxed" style={{color: '#4b5563'}}>
                We are a local store in Saidu Sharif. You can see the products in the shop before you buy, and ask staff about the fit for your job.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                {["Light Bulbs", "LED Fixtures", "Sockets", "Switches", "Wires & Cables", "Fans", "Home Appliances"].map((item, i) => (
                  <span key={i} className="px-4 py-2 text-xs font-semibold rounded-full" style={{backgroundColor: 'rgba(14,38,71,0.08)', color: '#0E2647'}}>
                    {item}
                  </span>
                ))}
              </div>
            </div>
            <div className="relative">
              <img src={ASSETS.shopInterior2} alt="Shelves of bulbs, cables and switches inside Sadaat Electrical Store" className="rounded-xl w-full h-[180px] sm:h-[220px] lg:h-[280px] object-cover" loading="lazy" decoding="async" width={800} height={600} />
              <div className="absolute bottom-4 left-4 lg:bottom-[-24px] lg:left-[-24px] p-4 lg:p-5 rounded-xl shadow-lg" style={{backgroundColor: '#0E2647'}}>
                <p className="text-xl lg:text-2xl font-semibold text-white">5+</p>
                <p className="text-[10px] lg:text-xs text-mist font-medium">Years Serving</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories We Serve */}
      <section className="section-y" style={{backgroundColor: '#F7F9FC'}}>
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <div className="text-center mb-5 sm:mb-8">
            <span className="text-xs font-semibold mb-3 block" style={{color: '#0E2647'}}>Our Products</span>
            <h2 className="section-title" style={{color: '#0E2647'}}>Everything Electrical, One Place</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { name: 'Lighting', image: ASSETS.ledLights },
              { name: 'Switches', image: ASSETS.switchesBedroom },
              { name: 'Wiring', image: ASSETS.copperWire },
              { name: 'Fans', image: ASSETS.fanPoster },
              { name: 'Appliances', image: ASSETS.heatingAppliances },
              { name: 'Accessories', image: ASSETS.pvcConduit },
            ].map((cat, i) => (
              <div key={i} className="lift zoom relative overflow-hidden rounded-xl group cursor-pointer aspect-[4/3]">
                <img src={cat.image} alt={cat.name} width={400} height={300} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#08182E]/85 to-transparent">
                  <div className="absolute bottom-0 left-0 right-0 p-3 text-center">
                    <p className="text-sm font-semibold text-white">{cat.name}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Review */}
      <section className="section-y">
        <div className="max-w-4xl mx-auto px-4 lg:px-6">
          <div className="text-center mb-5 sm:mb-8">
            <span className="text-xs font-semibold mb-3 block" style={{color: '#0E2647'}}>Testimonials</span>
            <h2 className="section-title" style={{color: '#0E2647'}}>What Our Customers Say</h2>
          </div>
          <div className="relative p-5 lg:p-8 rounded-xl" style={{backgroundColor: '#F7F9FC'}}>
            <svg aria-hidden="true" className="absolute top-6 left-6 w-12 h-12 opacity-10" style={{color: '#0E2647'}} fill="currentColor" viewBox="0 0 24 24">
              <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10H14.017zM0 21v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151C7.563 6.068 6 8.789 6 11h4v10H0z" />
            </svg>
            <div className="relative z-10">
              <div className="flex items-center gap-1 mb-4" role="img" aria-label="Rated 5 out of 5">
                {[1,2,3,4,5].map((star) => (
                  <svg aria-hidden="true" key={star} className="w-5 h-5" fill="#F5A218" viewBox="0 0 24 24">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                ))}
              </div>
              <p className="text-base sm:text-lg lg:text-xl italic mb-4 sm:mb-6" style={{color: '#4B5563'}}>
                "I recommend to everyone… find your everything with Sadaat Electrical Store. Great products, great prices, and amazing service!"
              </p>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full flex items-center justify-center font-semibold text-white" style={{backgroundColor: '#0E2647'}}>
                  UK
                </div>
                <div>
                  <p className="font-semibold" style={{color: '#0E2647'}}>Usman Khan</p>
                  <p className="text-xs" style={{color: '#4B5563'}}>Verified Customer</p>
                </div>
                <div className="ml-auto">
                  <svg aria-hidden="true" className="w-8 h-8" fill="#1877F2" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="section-y" style={{backgroundColor: '#F7F9FC'}}>
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <div className="text-center mb-5 sm:mb-8">
            <span className="text-xs font-semibold mb-3 block" style={{color: '#0E2647'}}>Why Us</span>
            <h2 className="section-title" style={{color: '#0E2647'}}>The Sadaat Difference</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
            {[
              { 
                title: "In-Store Shopping", 
                desc: "Visit our store and see products firsthand. Touch, feel, and choose with confidence.",
                icon: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
              },
              { 
                title: "Sealed Stock", 
                desc: "Items arrive sealed in the maker's packing. Keep your receipt for the maker's warranty.",
                icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
              },
              { 
                title: "Wholesale and Retail", 
                desc: "We sell to homes and trade. Ask in the shop for bulk and wholesale rates for larger orders.",
                icon: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              },
            ].map((value, i) => (
              <div key={i} className="lift text-center p-4 sm:p-6 rounded-xl bg-white" style={{boxShadow: '0 1px 3px rgba(0,0,0,0.05)'}}>
                <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl flex items-center justify-center mx-auto mb-3 sm:mb-5" style={{backgroundColor: 'rgba(14,38,71,0.1)'}}>
                  <svg aria-hidden="true" className="w-8 h-8" style={{color: '#0E2647'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={value.icon} />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold mb-3" style={{color: '#0E2647'}}>{value.title}</h3>
                <p className="text-sm leading-relaxed" style={{color: '#4B5563'}}>{value.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Visit Store CTA */}
      <section className="section-y">
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <div className="relative overflow-hidden rounded-3xl" style={{background: 'linear-gradient(135deg, #0E2647 0%, #08182E 100%)'}}>
            <div className="absolute inset-0 opacity-10">
              <img src={ASSETS.shopFans} alt="" width={800} height={600} loading="lazy" decoding="async" className="w-full h-full object-cover" />
            </div>
            <div className="relative p-5 sm:p-8 lg:p-16 text-center">
              <h2 className="section-title text-white mb-4">Visit Our Store Today</h2>
              <p className="text-base text-mist mb-6 max-w-xl mx-auto">
                Come see our full range of electrical products in person. Our friendly staff is ready to help you find exactly what you need.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6">
                <div className="flex items-center gap-2 text-white">
                  <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span className="text-sm">Saidu Sharif, KPK</span>
                </div>
                <div className="hidden sm:block w-1 h-1 rounded-full bg-[#DCE3EE]" />
                <div className="flex items-center gap-2 text-white">
                  <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-sm">{HOURS_TEXT}</span>
                </div>
              </div>
              <div className="flex flex-wrap justify-center gap-4">
                <a
                  href={`tel:${STORE.phone}`}
                  className="btn-cta bg-white hover:bg-brand-blue-light flex items-center gap-2"
                  style={{color: '#0E2647'}}
                >
                  <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  Call Now
                </a>
                <a
                  href={`https://wa.me/${STORE.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-cta bg-[#15803D] text-white hover:brightness-110 flex items-center gap-2"
                >
                  <svg aria-hidden="true" className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                  WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
