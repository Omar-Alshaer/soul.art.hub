/**
 * Product Page Theme Manager
 * Handles dark mode toggle specifically for product pages
 */

(function() {
    'use strict';
    
    // Get current theme from localStorage or default to light
    let currentTheme = localStorage.getItem('theme') || 'light';
    
    console.log('🎨 Product Theme Manager - Initial theme:', currentTheme);
    
    // Initialize theme when DOM is ready
    document.addEventListener('DOMContentLoaded', function() {
        console.log('🚀 Product Theme Manager - DOM Content Loaded');
        initializeProductTheme();
        setupThemeToggle();
    });
    
    function initializeProductTheme() {
        console.log('🎨 Initializing product theme:', currentTheme);
        
        // Apply theme to document root
        document.documentElement.setAttribute('data-theme', currentTheme);
        
        // Apply theme to body
        document.body.setAttribute('data-theme', currentTheme);
        
        // Update theme toggle button
        updateThemeToggleButton();
        
        console.log('✅ Product theme initialized successfully');
    }
    
    function setupThemeToggle() {
        const themeToggle = document.getElementById('theme-toggle');
        console.log('🔍 Looking for theme toggle button:', themeToggle);
        
        if (themeToggle) {
            // Remove any existing listeners
            themeToggle.removeEventListener('click', handleThemeToggle);
            
            // Add new listener
            themeToggle.addEventListener('click', handleThemeToggle);
            console.log('✅ Theme toggle event listener added');
        } else {
            console.log('❌ Theme toggle button not found');
        }
    }
    
    function handleThemeToggle(event) {
        event.preventDefault();
        console.log('🔄 Theme toggle clicked, current theme:', currentTheme);
        
        // Toggle theme
        currentTheme = currentTheme === 'light' ? 'dark' : 'light';
        console.log('🔄 New theme:', currentTheme);
        
        // Apply new theme
        document.documentElement.setAttribute('data-theme', currentTheme);
        document.body.setAttribute('data-theme', currentTheme);
        
        // Save to localStorage
        localStorage.setItem('theme', currentTheme);
        console.log('💾 Theme saved to localStorage');
        
        // Update button appearance
        updateThemeToggleButton();
        
        console.log('✅ Theme toggle completed successfully');
    }
    
    function updateThemeToggleButton() {
        const themeToggle = document.getElementById('theme-toggle');
        
        if (themeToggle) {
            themeToggle.setAttribute('data-theme', currentTheme);
            
            const sunIcon = themeToggle.querySelector('.sun-icon');
            const moonIcon = themeToggle.querySelector('.moon-icon');
            
            if (sunIcon && moonIcon) {
                if (currentTheme === 'dark') {
                    sunIcon.style.display = 'none';
                    moonIcon.style.display = 'inline';
                    console.log('🌙 Showing moon icon');
                } else {
                    sunIcon.style.display = 'inline';
                    moonIcon.style.display = 'none';
                    console.log('☀️ Showing sun icon');
                }
            } else {
                console.log('⚠️ Icons not found in theme toggle button');
            }
        }
    }
    
    // Make theme functions globally available
    window.productThemeManager = {
        getCurrentTheme: function() {
            return currentTheme;
        },
        setTheme: function(theme) {
            if (theme === 'light' || theme === 'dark') {
                currentTheme = theme;
                initializeProductTheme();
            }
        },
        toggleTheme: handleThemeToggle
    };
    
    console.log('🎯 Product Theme Manager loaded successfully');
})();
