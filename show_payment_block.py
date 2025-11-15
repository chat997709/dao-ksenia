text = open('script.js', encoding='utf-8').read()
start = text.index('  (function initialisePaymentModal() {')
end = text.index('  })();', start) + len('  })();')
print(text[start:end])
