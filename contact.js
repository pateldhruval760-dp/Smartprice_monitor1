// Contact Page JavaScript

let selectedRating = 0;

document.addEventListener('DOMContentLoaded', function () {
    setupContactEventListeners();
    loadRecentFeedback();
    setupFAQ();
    updateCartCount();
});

function setupContactEventListeners() {
    // Contact form submission
    document.getElementById('contactForm').addEventListener('submit', handleContactSubmission);

    // Feedback form submission
    document.getElementById('feedbackForm').addEventListener('submit', handleFeedbackSubmission);

    // Star rating removed
    // setupStarRating();
}

function setupStarRating() {
    const stars = document.querySelectorAll('.star');
    const ratingText = document.getElementById('ratingText');

    const ratingTexts = {
        1: 'Poor - Needs significant improvement',
        2: 'Fair - Could be better',
        3: 'Good - Satisfactory experience',
        4: 'Very Good - Exceeded expectations',
        5: 'Excellent - Outstanding experience!'
    };

    stars.forEach((star, index) => {
        star.addEventListener('mouseover', () => {
            highlightStars(index + 1);
            ratingText.textContent = ratingTexts[index + 1];
        });

        star.addEventListener('mouseout', () => {
            highlightStars(selectedRating);
            if (selectedRating === 0) {
                ratingText.textContent = 'Click to rate';
            } else {
                ratingText.textContent = ratingTexts[selectedRating];
            }
        });

        star.addEventListener('click', () => {
            selectedRating = index + 1;
            highlightStars(selectedRating);
            ratingText.textContent = ratingTexts[selectedRating];
        });
    });
}

function highlightStars(rating) {
    const stars = document.querySelectorAll('.star');
    stars.forEach((star, index) => {
        if (index < rating) {
            star.classList.add('active');
        } else {
            star.classList.remove('active');
        }
    });
}

function handleContactSubmission(e) {
    e.preventDefault();

    const formData = {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        subject: document.getElementById('subject').value,
        message: document.getElementById('message').value,
        timestamp: new Date().toISOString()
    };

    // Simulate form submission
    const submitBtn = e.target.querySelector('button[type="submit"]');
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    setTimeout(() => {
        // Show success message
        showFormSuccess('contactForm', 'Message Sent Successfully!', 'Thank you for contacting us. We\'ll get back to you within 24 hours.');

        // Reset form
        e.target.reset();

        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;

        showNotification('Message sent successfully!', 'success');
    }, 2000);
}

function handleFeedbackSubmission(e) {
    e.preventDefault();

    // Rating validation removed
    /*
    if (selectedRating === 0) {
        showNotification('Please select a rating before submitting', 'error');
        return;
    }
    */

    const feedbackData = {
        rating: 5, // Default rating
        name: document.getElementById('feedbackName').value || 'Anonymous',
        comment: document.getElementById('feedbackComment').value,
        date: new Date().toLocaleDateString(),
        timestamp: new Date().toISOString()
    };

    // Add to feedbacks array
    feedbacks.unshift(feedbackData);

    // Simulate form submission
    const submitBtn = e.target.querySelector('button[type="submit"]');
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    setTimeout(() => {
        // Show success message
        showFormSuccess('feedbackForm', 'Feedback Submitted!', 'Thank you for your valuable feedback. It helps us improve our service.');

        // Reset form
        e.target.reset();
        selectedRating = 0;
        // highlightStars(0);
        // document.getElementById('ratingText').textContent = 'Click to rate';

        // Reload recent feedback
        loadRecentFeedback();

        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;

        showNotification('Feedback submitted successfully!', 'success');
    }, 2000);
}

function showFormSuccess(formId, title, message) {
    const form = document.getElementById(formId);
    const successDiv = document.createElement('div');
    successDiv.className = 'form-success';
    successDiv.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <h3>${title}</h3>
        <p>${message}</p>
    `;

    // Remove existing success messages
    const existingSuccess = form.querySelector('.form-success');
    if (existingSuccess) {
        existingSuccess.remove();
    }

    // Insert at the beginning of the form
    form.insertBefore(successDiv, form.firstChild);

    // Remove success message after 5 seconds
    setTimeout(() => {
        successDiv.remove();
    }, 5000);
}

function loadRecentFeedback() {
    const feedbackList = document.getElementById('recentFeedbackList');

    if (feedbacks.length === 0) {
        feedbackList.innerHTML = `
            <div style="text-align: center; padding: 2rem; color: #6b7280;">
                <i class="fas fa-comments" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                <p>No feedback yet. Be the first to share your experience!</p>
            </div>
        `;
        return;
    }

    feedbackList.innerHTML = '';

    // Show last 3 feedback items
    const recentFeedbacks = feedbacks.slice(0, 3);

    recentFeedbacks.forEach(feedback => {
        const feedbackItem = document.createElement('div');
        feedbackItem.className = 'feedback-item';

        // Generate star rating display removed
        let starsHTML = '';
        /*
        for (let i = 1; i <= 5; i++) {
            starsHTML += `<span class="star ${i <= feedback.rating ? '' : 'empty'}">★</span>`;
        }
        */

        feedbackItem.innerHTML = `
            <div class="feedback-header-item">
                <div class="feedback-user">
                    <div class="feedback-avatar">${feedback.name.charAt(0).toUpperCase()}</div>
                    <div class="feedback-user-info">
                        <h4>${feedback.name}</h4>
                        <div class="feedback-date">${feedback.date}</div>
                    </div>
                </div>
                <!-- <div class="feedback-rating-display">${starsHTML}</div> -->
            </div>
            ${feedback.comment ? `<div class="feedback-comment">"${feedback.comment}"</div>` : ''}
        `;

        feedbackList.appendChild(feedbackItem);
    });
}

function setupFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');

        question.addEventListener('click', () => {
            const isActive = item.classList.contains('active');

            // Close all FAQ items
            faqItems.forEach(faqItem => {
                faqItem.classList.remove('active');
            });

            // Open clicked item if it wasn't active
            if (!isActive) {
                item.classList.add('active');
            }
        });
    });
}

// Auto-fill contact form if user is logged in
document.addEventListener('DOMContentLoaded', function () {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        const user = JSON.parse(savedUser);
        const nameParts = user.name.split(' ');

        document.getElementById('firstName').value = nameParts[0] || '';
        document.getElementById('lastName').value = nameParts.slice(1).join(' ') || '';
        document.getElementById('email').value = user.email || '';
        document.getElementById('feedbackName').value = user.name || '';
    }
});