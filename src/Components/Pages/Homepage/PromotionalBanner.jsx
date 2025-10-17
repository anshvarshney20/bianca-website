import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

export default function PromotionalBanner({ bannerData, loading }) {
    // Filter promotional banners
    const navigate = useNavigate();
    const promotionalBanners = bannerData?.filter(
        (banner) => banner.isPromotional === true && banner.status === true && !banner.isDeleted
    );

    const showPromoModal = () => {
        if (!promotionalBanners || promotionalBanners.length === 0) return;

        // For simplicity, show the first promotional banner
        const banner = promotionalBanners[0];

        Swal.fire({
            html: `
            <div style="text-align: center; padding: 0;">
              <div style="background: linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%); padding: 25px; margin: -20px -20px 20px -20px; border-radius: 15px 15px 0 0;">
                <div style="display: inline-block; background: #ffd93d; color: #333; padding: 8px 20px; border-radius: 25px; font-weight: 700; font-size: 14px; margin-bottom: 15px; letter-spacing: 1px;">
                  ⚡ LIMITED TIME OFFER
                </div>
                <h1 style="color: white; font-size: 32px; font-weight: 800; margin: 10px 0; text-shadow: 2px 2px 4px rgba(0,0,0,0.2);">
                  ${banner.title_en || 'MEGA SALE EVENT'}
                </h1>
                <p style="color: rgba(255,255,255,0.95); font-size: 18px; margin: 10px 0 0 0;">
                  ${banner.description_en || 'Up to 70% OFF on All Products'}
                </p>
              </div>

              <img src="${banner.image}" 
                   alt="${banner.title_en || 'Promotional Banner'}" 
                   style="width: 100%; max-width: 500px; height: 280px; object-fit: cover; border-radius: 12px; margin: 20px auto; box-shadow: 0 8px 20px rgba(0,0,0,0.15); display: block;">
            </div>
            `,
            width: '650px',
            showCancelButton: true,
            confirmButtonText: '🛍️ Shop Now',
            cancelButtonText: 'Maybe Later',
            showCloseButton: true,
            allowOutsideClick: false,
            customClass: {
                popup: 'promo-popup',
                confirmButton: 'swal-confirm-btn',
                cancelButton: 'swal-cancel-btn'
            },
            didOpen: () => {
                const style = document.createElement('style');
                style.textContent = `
                    .swal2-popup { border-radius: 20px !important; padding: 0 !important; }
                    .swal2-html-container { margin: 0 !important; padding: 20px !important; }
                    .swal-confirm-btn {
                        background: linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%) !important;
                        border-radius: 50px !important; padding: 12px 40px !important;
                        font-size: 16px !important; font-weight: 600 !important;
                        box-shadow: 0 4px 15px rgba(255,107,107,0.4) !important; border: none !important;
                    }
                    .swal-cancel-btn {
                        background: #6c757d !important; border-radius: 50px !important;
                        padding: 12px 30px !important; font-size: 16px !important; font-weight: 600 !important;
                        border: none !important;
                    }
                `;
                document.head.appendChild(style);
            }
        }).then((result) => {
            if (result.isConfirmed) {
                Swal.fire({
                    icon: 'success',
                    title: 'Redirecting to Store...',
                    text: 'Get ready for amazing deals!',
                    timer: 2000,
                    showConfirmButton: false
                });
                navigate(`/Product/${banner?.productId || '#'}`);
            }
        });
    };

useEffect(() => {
    // Get the last promo shown timestamp from localStorage
    const lastShown = localStorage.getItem('promoShownTime');
    const now = Date.now();

    // Define session duration (e.g., until browser close ~ 30 mins is arbitrary here)
    const SESSION_DURATION = 30 * 60 * 1000; // 30 minutes in ms

    if (!lastShown || now - parseInt(lastShown) > SESSION_DURATION) {
        const timer = setTimeout(() => {
            showPromoModal();
            localStorage.setItem('promoShownTime', now.toString());
        }, 1000);

        return () => clearTimeout(timer);
    }
}, [bannerData]);


    return <></>;
}
