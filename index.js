const colorInput = document.getElementById('color-picker')
const modeInput = document.getElementById('mode')
const generateColorSchemeBtn = document.getElementById('generate-color-scheme')
const colorScheme = document.querySelector('.color-scheme')

let colorValue = colorInput.value.replace(/^#/, '')
let modeValue = modeInput.value

colorInput.addEventListener('input', function(event) {
    colorValue = event.target.value.replace(/^#/, '')
})

modeInput.addEventListener('change', function(event) {
    modeValue = event.target.value
})

generateColorSchemeBtn.addEventListener('click', function() {
    renderColorScheme()
})

colorScheme.addEventListener('click', async(e) => {
    const colorEl = e.target.closest('.color')
    if (!colorEl) return

    const hexCodeEl = colorEl.querySelector('.hex-code')
    const copyBtn = colorEl.querySelector('.copy')
    if (!hexCodeEl || !copyBtn) return

    const textToCopy = hexCodeEl.textContent.trim()

    try {
        await navigator.clipboard.writeText(textToCopy)


        if (!copyBtn) return

        const originalHTML = copyBtn.innerHTML
        copyBtn.textContent = 'Copied!'

        colorEl.addEventListener('mouseleave', function restoreCopyText() {
            setTimeout(() => {
                copyBtn.innerHTML = originalHTML
            }, 150)
            colorEl.removeEventListener('mouseleave', restoreCopyText)
        })

        setTimeout(() => {
            copyBtn.innerHTML = originalIcon
        }, 500)
    } catch (err) {
        console.log('Copy failed:', err)
    }
})

function hexToRgb(hex) {
    hex = hex.replace('#', '')
    const bigInt = parseInt(hex, 16)
    return {
        r: (bigInt >> 16) & 255,
        g: (bigInt >> 8) & 255,
        b: bigInt & 255
    }
}

function luminance(r, g, b) {
    const a = [r, g, b].map(v => {
        v /= 255
        return (v <= 0.03928) ? v / 12.92 : Math.pow( (v + 0.055) / 1.055, 2.4 )
    })
    return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]
}

function getContrastColor(hex) {
    const rgb = hexToRgb(hex)
    return luminance(rgb.r, rgb.g, rgb.b) > 0.179 ? 'dark' : 'light'
}

function renderColorScheme() {
    fetch(`https://www.thecolorapi.com/scheme?hex=${colorValue}&mode=${modeValue}`)
        .then(response => response.json())
        .then(data => {
            const colorSchemeHTML = data.colors.map( (color) => {
                const contrastColor = getContrastColor(color.hex.value)
                return `
                    <div class="color" style="background-color: ${color.hex.value};">
                        <span class="color-code ${contrastColor}">
                            <span class="hex-code">${color.hex.value}</span>
                            <span class="copy"><i class="fa-solid fa-copy"></i>Copy</span>
                        </span>
                    </div>
                `
            }).join('')
            colorScheme.innerHTML = colorSchemeHTML
        })
}

renderColorScheme()
