// 统一工具卡片数据源 — 所有工具卡片（All Tools / Category / Home / Tool 页）均从此文件读取
// 使用 shortTitle 覆盖 JSON 中的冗长/不准确标题；desc 字段为卡片简介（务必简短、准确、无中英混杂）

export interface ToolCardData {
  category: string;
  /** 英文短标题（可选）：覆盖 JSON 中 "Xxx - Tools" 类冗长标题 */
  shortTitleEn?: string;
  /** 中文短标题（可选）：去除 JSON 中英文残留，使用简洁中文 */
  shortTitleZh?: string;
  /** 英文卡片简介 */
  descEn: string;
  /** 中文卡片简介 */
  descZh: string;
}

export const toolCardData: Record<string, ToolCardData> = {

  'age-calculator': {
    category: 'calculators',
    shortTitleEn: 'Age Calculator',
    shortTitleZh: '年龄计算器',
    descEn: 'Calculate your exact age in years, months, and days from your date of birth.',
    descZh: '周岁计算器，免费准确。',
  },

  'age-difference-calculator': {
    category: 'calculators',
    shortTitleEn: 'Age Difference Calculator',
    shortTitleZh: '年龄差计算器',
    descEn: 'Calculate age difference between two dates.',
    descZh: '计算两个人的生日相差多少年、多少月、多少天。',
  },

  'average-calculator': {
    category: 'calculators',
    shortTitleEn: 'Average Calculator',
    shortTitleZh: '平均值计算器',
    descEn: 'Quickly compute the mean, sum, and count for any list of numbers.',
    descZh: '平均值计算器，免费准确。',
  },

  'date-calculator': {
    category: 'calculators',
    shortTitleEn: 'Date Calculator',
    shortTitleZh: '日期计算器',
    descEn: 'Find the days between two dates or add/subtract days from any given date.',
    descZh: '日期计算器，免费准确。',
  },

  'grade-calculator': {
    category: 'calculators',
    shortTitleEn: 'Grade Calculator',
    shortTitleZh: '成绩计算器',
    descEn: 'Compute weighted GPA and total grade from subject scores.',
    descZh: '成绩计算器，免费准确。',
  },

  'lunar-age-calculator': {
    category: 'calculators',
    shortTitleEn: 'Lunar Age Calculator',
    shortTitleZh: '农历年龄计算器',
    descEn: 'Calculate age from lunar calendar date.',
    descZh: '根据农历日期计算年龄。',
  },

  'percentage-change-calculator': {
    category: 'calculators',
    shortTitleEn: 'Percentage Change Calculator',
    shortTitleZh: '百分比变化计算器',
    descEn: 'Calculate the percentage increase or decrease between any two values.',
    descZh: '百分比变化计算器，免费准确。',
  },

  'scientific-calculator': {
    category: 'calculators',
    shortTitleEn: 'Scientific Calculator',
    shortTitleZh: '科学计算器',
    descEn: 'Advanced calculator supporting trigonometric, logarithmic, and exponential functions.',
    descZh: '科学计算器，免费准确。',
  },

  'binary-hex-octal-converter': {
    category: 'converters',
    shortTitleEn: 'Binary, Hex & Octal Converter',
    shortTitleZh: '二进制/十六进制/八进制转换器',
    descEn: 'Convert  instantly.',
    descZh: '即时转换。',
  },

  'bytes-to-mb-converter': {
    category: 'converters',
    shortTitleEn: 'Bytes to MB Converter',
    shortTitleZh: '字节转MB转换器',
    descEn: 'Convert bytes to MB instantly.',
    descZh: '即时字节转MB转换。',
  },

  'celsius-to-fahrenheit-converter': {
    category: 'converters',
    shortTitleEn: 'Celsius to Fahrenheit Converter',
    shortTitleZh: '摄氏度转华氏度转换器',
    descEn: 'Convert Celsius to Fahrenheit instantly.',
    descZh: '即时摄氏度转华氏度转换。',
  },

  'certificate-maker': {
    category: 'converters',
    shortTitleEn: 'Certificate Maker',
    shortTitleZh: '证书制作工具',
    descEn: 'Convert  instantly.',
    descZh: '即时转换。',
  },

  'cm-to-inches-converter': {
    category: 'converters',
    shortTitleEn: 'Cm to Inches Converter',
    shortTitleZh: '厘米转英寸转换器',
    descEn: 'Convert cm to inches instantly.',
    descZh: '即时厘米转英寸转换。',
  },

  'compatibility-checker': {
    category: 'converters',
    shortTitleEn: 'Compatibility Checker',
    shortTitleZh: '星座配对检测器',
    descEn: 'Convert  instantly.',
    descZh: '即时转换。',
  },

  'cooking-measurement-converter': {
    category: 'converters',
    shortTitleEn: 'Cooking Measurement Converter',
    shortTitleZh: '烹饪计量换算工具',
    descEn: 'Convert  instantly.',
    descZh: '即时转换。',
  },

  'date-converter': {
    category: 'converters',
    shortTitleEn: 'Date Converter',
    shortTitleZh: '日期转换器',
    descEn: 'Convert  instantly.',
    descZh: '即时转换。',
  },

  'file-size-converter': {
    category: 'converters',
    shortTitleEn: 'File Size Converter',
    shortTitleZh: '文件大小转换器',
    descEn: 'Convert  instantly.',
    descZh: '即时转换。',
  },

  'font-to-unicode': {
    category: 'converters',
    shortTitleEn: 'Font to Unicode Converter',
    shortTitleZh: '字体转Unicode工具',
    descEn: 'Convert  instantly.',
    descZh: '即时转换。',
  },

  'grams-to-cups-converter': {
    category: 'converters',
    shortTitleEn: 'Grams to Cups Converter',
    shortTitleZh: '克转杯转换器',
    descEn: 'Convert grams to cups instantly.',
    descZh: '即时克转杯转换。',
  },

  'kg-to-lbs-converter': {
    category: 'converters',
    shortTitleEn: 'Kg to Lbs Converter',
    shortTitleZh: '公斤转磅转换器',
    descEn: 'Convert kg to lbs instantly.',
    descZh: '即时公斤转磅转换。',
  },

  'land-measurement-converter': {
    category: 'converters',
    shortTitleEn: 'Land Measurement Converter',
    shortTitleZh: '土地面积换算工具',
    descEn: 'Convert  instantly.',
    descZh: '即时转换。',
  },

  'liters-to-gallons-converter': {
    category: 'converters',
    shortTitleEn: 'Liters to Gallons Converter',
    shortTitleZh: '升转加仑转换器',
    descEn: 'Convert liters to gallons instantly.',
    descZh: '即时升转加仑转换。',
  },

  'ml-to-oz-converter': {
    category: 'converters',
    shortTitleEn: 'Ml to Oz Converter',
    shortTitleZh: '毫升转盎司转换器',
    descEn: 'Convert mL to fl oz instantly.',
    descZh: '即时毫升转盎司转换。',
  },

  'mm-to-inches-converter': {
    category: 'converters',
    shortTitleEn: 'Mm to Inches Converter',
    shortTitleZh: '毫米转英寸转换器',
    descEn: 'Convert mm to inches instantly.',
    descZh: '即时毫米转英寸转换。',
  },

  'morse-code-converter': {
    category: 'converters',
    shortTitleEn: 'Morse Code Converter',
    shortTitleZh: '摩斯电码转换器',
    descEn: 'Convert  instantly.',
    descZh: '即时转换。',
  },

  'mph-to-kph-converter': {
    category: 'converters',
    shortTitleEn: 'Mph to Kph Converter',
    shortTitleZh: '英里转公里时速转换器',
    descEn: 'Convert mph to km/h instantly.',
    descZh: '即时英里转公里时速转换。',
  },

  'number-to-words': {
    category: 'converters',
    shortTitleEn: 'Number to Words',
    shortTitleZh: '数字转中文大写',
    descEn: 'Convert  instantly.',
    descZh: '即时转换。',
  },

  'recipe-scaler': {
    category: 'converters',
    shortTitleEn: 'Recipe Scaler & Converter',
    shortTitleZh: '食谱分量换算器',
    descEn: 'Convert  instantly.',
    descZh: '即时转换。',
  },

  'roman-numeral-converter': {
    category: 'converters',
    shortTitleEn: 'Roman Numeral Converter',
    shortTitleZh: '罗马数字转换器',
    descEn: 'Convert  instantly.',
    descZh: '即时转换。',
  },

  'scientific-notation-converter': {
    category: 'converters',
    shortTitleEn: 'Scientific Notation Converter',
    shortTitleZh: '科学计数法转换器',
    descEn: 'Convert  instantly.',
    descZh: '即时转换。',
  },

  'square-feet-to-square-meters-converter': {
    category: 'converters',
    shortTitleEn: 'Square Feet to Square Meters Converter',
    shortTitleZh: '平方英尺转平方米转换器',
    descEn: 'Convert sq ft to sq m instantly.',
    descZh: '即时平方英尺转平方米转换。',
  },

  'svg-to-png': {
    category: 'converters',
    shortTitleEn: 'SVG to PNG Converter',
    shortTitleZh: 'SVG转PNG工具',
    descEn: 'Convert  instantly.',
    descZh: '即时转换。',
  },

  'temperature-converter': {
    category: 'converters',
    shortTitleEn: 'Temperature Converter',
    shortTitleZh: '温度转换 - 转换工具',
    descEn: 'Convert  instantly.',
    descZh: '即时转换。',
  },

  'timestamp-converter': {
    category: 'converters',
    shortTitleEn: 'Timestamp Converter',
    shortTitleZh: '时间戳转换器',
    descEn: 'Convert  instantly.',
    descZh: '即时转换。',
  },

  'timezone-checker': {
    category: 'converters',
    shortTitleEn: 'Timezone Checker',
    shortTitleZh: '时区查询工具',
    descEn: 'Convert  instantly.',
    descZh: '即时转换。',
  },

  'unit-converter': {
    category: 'converters',
    shortTitleEn: 'Unit Converter',
    shortTitleZh: '单位转换 - 转换工具',
    descEn: 'Convert  instantly.',
    descZh: '即时转换。',
  },

  'zodiac-sign-checker': {
    category: 'converters',
    shortTitleEn: 'Zodiac Sign Checker',
    shortTitleZh: '星座查询工具',
    descEn: 'Convert  instantly.',
    descZh: '即时转换。',
  },

  'api-tester': {
    category: 'developer-tools',
    shortTitleEn: 'API Tester',
    shortTitleZh: 'API 测试工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '接口测试工具，免费准确。',
  },

  'barcode-generator': {
    category: 'developer-tools',
    shortTitleEn: 'Barcode Generator',
    shortTitleZh: '条形码生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '条码生成器，免费准确。',
  },

  'base64-encode-decode': {
    category: 'developer-tools',
    shortTitleEn: 'Base64 Encode & Decode',
    shortTitleZh: 'Base64 编码与解码',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: 'Base64编解码器，免费准确。',
  },

  'binary-translator': {
    category: 'developer-tools',
    shortTitleEn: 'Binary Translator',
    shortTitleZh: '二进制转换器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '二进制翻译器，免费准确。',
  },

  'box-shadow-generator': {
    category: 'developer-tools',
    shortTitleEn: 'Box Shadow Generator',
    shortTitleZh: '盒子阴影生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '阴影效果生成器，免费准确。',
  },

  'chmod-calculator': {
    category: 'developer-tools',
    shortTitleEn: 'Chmod Calculator',
    shortTitleZh: 'Chmod 权限计算器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '文件权限计算器，免费准确。',
  },

  'citation-generator': {
    category: 'developer-tools',
    shortTitleEn: 'Citation Generator',
    shortTitleZh: '引用生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '文献引用生成器，免费准确。',
  },

  'code-beautifier': {
    category: 'developer-tools',
    shortTitleEn: 'Code Beautifier',
    shortTitleZh: '代码美化工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '代码美化工具，免费准确。',
  },

  'color-blindness-simulator': {
    category: 'developer-tools',
    shortTitleEn: 'Color Blindness Simulator',
    shortTitleZh: '色盲模拟器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '色盲模拟工具，免费准确。',
  },

  'color-code-converter': {
    category: 'developer-tools',
    shortTitleEn: 'Color Code Converter',
    shortTitleZh: '颜色代码转换器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '颜色格式转换器，免费准确。',
  },

  'color-contrast-checker': {
    category: 'developer-tools',
    shortTitleEn: 'Color Contrast Checker',
    shortTitleZh: '颜色对比度检查器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '色彩对比度检测，免费准确。',
  },

  'color-palette-generator': {
    category: 'developer-tools',
    shortTitleEn: 'Color Palette Generator',
    shortTitleZh: '调色板生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '配色方案生成器，免费准确。',
  },

  'color-picker': {
    category: 'developer-tools',
    shortTitleEn: 'Color Picker',
    shortTitleZh: '颜色选择器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '取色工具，免费准确。',
  },

  'cron-expression-generator': {
    category: 'developer-tools',
    shortTitleEn: 'Cron Expression Generator',
    shortTitleZh: 'Cron 表达式生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '定时表达式生成器，免费准确。',
  },

  'css-animation-generator': {
    category: 'developer-tools',
    shortTitleEn: 'CSS Animation Generator',
    shortTitleZh: 'CSS 动画生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: 'CSS动画生成器，免费准确。',
  },

  'css-border-radius-generator': {
    category: 'developer-tools',
    shortTitleEn: 'CSS Border Radius Generator',
    shortTitleZh: 'CSS 圆角生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '圆角生成器，免费准确。',
  },

  'css-clip-path-generator': {
    category: 'developer-tools',
    shortTitleEn: 'CSS Clip Path Generator',
    shortTitleZh: 'CSS 裁剪路径生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '裁剪路径生成器，免费准确。',
  },

  'css-flexbox-generator': {
    category: 'developer-tools',
    shortTitleEn: 'CSS Flexbox Generator',
    shortTitleZh: 'CSS Flexbox 生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '弹性布局生成器，免费准确。',
  },

  'css-glassmorphism-generator': {
    category: 'developer-tools',
    shortTitleEn: 'CSS Glassmorphism Generator',
    shortTitleZh: 'CSS毛玻璃效果生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '玻璃拟态生成器，免费准确。',
  },

  'css-gradient-text-generator': {
    category: 'developer-tools',
    shortTitleEn: 'CSS Gradient Text Generator',
    shortTitleZh: 'CSS渐变文字生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '渐变文字生成器，免费准确。',
  },

  'css-minifier': {
    category: 'developer-tools',
    shortTitleEn: 'CSS Minifier',
    shortTitleZh: 'CSS压缩工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: 'CSS压缩工具，免费准确。',
  },

  'css-neumorphism-generator': {
    category: 'developer-tools',
    shortTitleEn: 'CSS Neumorphism Generator',
    shortTitleZh: 'CSS拟物效果生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '新拟态生成器，免费准确。',
  },

  'css-text-effects-generator': {
    category: 'developer-tools',
    shortTitleEn: 'CSS Text Effects Generator',
    shortTitleZh: 'CSS文字效果生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '文字特效生成器，免费准确。',
  },

  'csv-viewer': {
    category: 'developer-tools',
    shortTitleEn: 'CSV Viewer',
    shortTitleZh: 'CSV表格查看器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: 'CSV查看器，免费准确。',
  },

  'dns-lookup': {
    category: 'developer-tools',
    shortTitleEn: 'DNS Lookup',
    shortTitleZh: 'DNS查询工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: 'DNS查询工具，免费准确。',
  },

  'font-pairing': {
    category: 'developer-tools',
    shortTitleEn: 'Font Pairing',
    shortTitleZh: '字体配对',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '字体搭配工具，免费准确。',
  },

  'graphql-tester': {
    category: 'developer-tools',
    shortTitleEn: 'GraphQL Tester',
    shortTitleZh: 'GraphQL测试器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: 'GraphQL测试工具，免费准确。',
  },

  'hash-generator': {
    category: 'developer-tools',
    shortTitleEn: 'Hash Generator',
    shortTitleZh: '哈希生成器 - 开发者工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '哈希生成器，免费准确。',
  },

  'hex-rgb-converter': {
    category: 'developer-tools',
    shortTitleEn: 'HEX to RGB Converter',
    shortTitleZh: 'HEX/RGB颜色转换器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: 'HEX-RGB转换器，免费准确。',
  },

  'html-beautifier': {
    category: 'developer-tools',
    shortTitleEn: 'HTML Beautifier',
    shortTitleZh: 'HTML代码美化工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: 'HTML美化工具，免费准确。',
  },

  'html-css-js-editor': {
    category: 'developer-tools',
    shortTitleEn: 'HTML/CSS/JS Editor',
    shortTitleZh: 'HTML/CSS/JS在线编辑器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '网页即时编辑器，免费准确。',
  },

  'html-entities-converter': {
    category: 'developer-tools',
    shortTitleEn: 'HTML Entities Converter',
    shortTitleZh: 'HTML实体编码转换',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: 'HTML实体转换器，免费准确。',
  },

  'html-entity-encoder': {
    category: 'developer-tools',
    shortTitleEn: 'HTML Entity Encoder/Decoder',
    shortTitleZh: 'HTML实体编码/解码',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: 'HTML实体编码器，免费准确。',
  },

  'html-minifier': {
    category: 'developer-tools',
    shortTitleEn: 'HTML Minifier',
    shortTitleZh: 'HTML压缩工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: 'HTML压缩工具，免费准确。',
  },

  'html-to-markdown': {
    category: 'developer-tools',
    shortTitleEn: 'HTML to Markdown',
    shortTitleZh: 'HTML转Markdown工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: 'HTML转Markdown工具，免费准确。',
  },

  'http-headers-reference': {
    category: 'developer-tools',
    shortTitleEn: 'HTTP Headers Reference',
    shortTitleZh: 'HTTP头部参考工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: 'HTTP头参考，免费准确。',
  },

  'http-status-code-reference': {
    category: 'developer-tools',
    shortTitleEn: 'HTTP Status Code Reference',
    shortTitleZh: 'HTTP 状态码参考',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: 'HTTP状态码参考，免费准确。',
  },

  'internet-speed-test': {
    category: 'developer-tools',
    shortTitleEn: 'Internet Speed Test',
    shortTitleZh: '网速测试',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '网速测试工具，免费准确。',
  },

  'ip-address-lookup': {
    category: 'developer-tools',
    shortTitleEn: 'IP Address Lookup',
    shortTitleZh: 'IP地址查询',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: 'IP地址查询，免费准确。',
  },

  'ip-subnet-calculator': {
    category: 'developer-tools',
    shortTitleEn: 'IP Subnet Calculator',
    shortTitleZh: 'IP子网计算器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '子网计算器，免费准确。',
  },

  'js-minifier': {
    category: 'developer-tools',
    shortTitleEn: 'JavaScript Minifier',
    shortTitleZh: 'JavaScript压缩工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: 'JS压缩工具，免费准确。',
  },

  'json-formatter': {
    category: 'developer-tools',
    shortTitleEn: 'JSON Formatter',
    shortTitleZh: 'JSON格式化工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: 'JSON格式化工具，免费准确。',
  },

  'json-path-tester': {
    category: 'developer-tools',
    shortTitleEn: 'JSONPath Tester',
    shortTitleZh: 'JSONPath测试工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: 'JSON路径测试，免费准确。',
  },

  'json-schema-generator': {
    category: 'developer-tools',
    shortTitleEn: 'JSON Schema Generator',
    shortTitleZh: 'JSON Schema生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: 'JSON架构生成器，免费准确。',
  },

  'json-to-csv': {
    category: 'developer-tools',
    shortTitleEn: 'JSON to CSV Converter',
    shortTitleZh: 'JSON转CSV转换器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: 'JSON转CSV工具，免费准确。',
  },

  'json-to-typescript': {
    category: 'developer-tools',
    shortTitleEn: 'JSON to TypeScript Converter',
    shortTitleZh: 'JSON转TypeScript转换器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'json-to-yaml': {
    category: 'developer-tools',
    shortTitleEn: 'JSON to YAML Converter',
    shortTitleZh: 'JSON转YAML转换器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'json-tree-viewer': {
    category: 'developer-tools',
    shortTitleEn: 'JSON Tree Viewer',
    shortTitleZh: 'JSON树形视图',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'json-validator': {
    category: 'developer-tools',
    shortTitleEn: 'JSON Validator',
    shortTitleZh: 'JSON验证器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'jwt-decoder': {
    category: 'developer-tools',
    shortTitleEn: 'JWT Decoder',
    shortTitleZh: 'JWT解码器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: 'JWT解码器，免费准确。',
  },

  'jwt-generator': {
    category: 'developer-tools',
    shortTitleEn: 'JWT Generator',
    shortTitleZh: 'JWT生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: 'JWT生成器，免费准确。',
  },

  'markdown-editor': {
    category: 'developer-tools',
    shortTitleEn: 'Markdown Editor',
    shortTitleZh: 'Markdown 编辑器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'markdown-to-html': {
    category: 'developer-tools',
    shortTitleEn: 'Markdown to HTML Converter',
    shortTitleZh: 'Markdown 转 HTML 转换器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'password-generator': {
    category: 'developer-tools',
    shortTitleEn: 'Password Generator',
    shortTitleZh: '密码生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '密码生成器，免费准确。',
  },

  'password-strength-checker': {
    category: 'developer-tools',
    shortTitleEn: 'Password Strength Checker',
    shortTitleZh: '密码强度检测器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'port-scanner': {
    category: 'developer-tools',
    shortTitleEn: 'Port Scanner',
    shortTitleZh: '端口扫描器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'qr-code-generator': {
    category: 'developer-tools',
    shortTitleEn: 'QR Code Generator',
    shortTitleZh: '二维码生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '二维码生成器，免费准确。',
  },

  'regex-tester': {
    category: 'developer-tools',
    shortTitleEn: 'Regex Tester',
    shortTitleZh: '正则表达式测试器 - 开发者工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '正则表达式测试，免费准确。',
  },

  'roast-my-website': {
    category: 'developer-tools',
    shortTitleEn: 'Roast My Website',
    shortTitleZh: '网站吐槽工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'sql-formatter': {
    category: 'developer-tools',
    shortTitleEn: 'SQL Formatter',
    shortTitleZh: 'SQL格式化工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'ssl-checker': {
    category: 'developer-tools',
    shortTitleEn: 'SSL Checker',
    shortTitleZh: 'SSL检查器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'svg-editor': {
    category: 'developer-tools',
    shortTitleEn: 'SVG Editor',
    shortTitleZh: 'SVG编辑器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'tailwind-playground': {
    category: 'developer-tools',
    shortTitleEn: 'Tailwind CSS Playground',
    shortTitleZh: 'Tailwind CSS Playground',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'test-data-generator': {
    category: 'developer-tools',
    shortTitleEn: 'Test Data Generator',
    shortTitleZh: '测试数据生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '测试数据生成器，免费准确。',
  },

  'totp-2fa-generator': {
    category: 'developer-tools',
    shortTitleEn: 'TOTP 2FA Generator',
    shortTitleZh: 'TOTP双因素验证生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '双重验证生成器，免费准确。',
  },

  'url-encode-decode': {
    category: 'developer-tools',
    shortTitleEn: 'URL Encode Decode',
    shortTitleZh: 'URL 编解码工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: 'URL编解码器，免费准确。',
  },

  'user-agent-generator': {
    category: 'developer-tools',
    shortTitleEn: 'User Agent Generator',
    shortTitleZh: 'User Agent生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: 'UA生成器，免费准确。',
  },

  'uuid-generator': {
    category: 'developer-tools',
    shortTitleEn: 'UUID Generator',
    shortTitleZh: 'UUID生成器 - 开发者工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '唯一标识符生成器，免费准确。',
  },

  'websocket-tester': {
    category: 'developer-tools',
    shortTitleEn: 'WebSocket Tester',
    shortTitleZh: 'WebSocket测试器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: 'WebSocket测试工具，免费准确。',
  },

  'whois-lookup': {
    category: 'developer-tools',
    shortTitleEn: 'WHOIS Lookup',
    shortTitleZh: 'WHOIS查询',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'word-cloud-generator': {
    category: 'developer-tools',
    shortTitleEn: 'Word Cloud Generator',
    shortTitleZh: '词云生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '词云生成器，免费准确。',
  },

  'xml-to-json': {
    category: 'developer-tools',
    shortTitleEn: 'XML to JSON Converter',
    shortTitleZh: 'XML转JSON工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'yaml-to-json': {
    category: 'developer-tools',
    shortTitleEn: 'YAML to JSON Converter',
    shortTitleZh: 'YAML转JSON工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'balloon-payment-calculator': {
    category: 'finance',
    shortTitleEn: 'Balloon Payment Calculator',
    shortTitleZh: '气球贷计算器',
    descEn: 'Calculate balloon payment. Free, accurate.',
    descZh: '气球贷还款计算，免费准确。',
  },

  'bank-interest-comparison': {
    category: 'finance',
    shortTitleEn: 'Bank Interest Comparison',
    shortTitleZh: '银行利率对比工具',
    descEn: 'Calculate bank interest comparison. Free, accurate.',
    descZh: '银行利息对比计算，免费准确。',
  },

  'bi-weekly-payment-calculator': {
    category: 'finance',
    shortTitleEn: 'Bi-Weekly Payment Calculator',
    shortTitleZh: '双周还款计算器',
    descEn: 'Calculate bi weekly payment. Free, accurate.',
    descZh: '双周还款计算，免费准确。',
  },

  'break-even-calculator': {
    category: 'finance',
    shortTitleEn: 'Break Even Calculator',
    shortTitleZh: '盈亏平衡点计算器',
    descEn: 'Calculate break even. Free, accurate.',
    descZh: '盈亏平衡计算，免费准确。',
  },

  'cagr-calculator': {
    category: 'finance',
    shortTitleEn: 'CAGR Calculator',
    shortTitleZh: 'CAGR 计算器',
    descEn: 'Calculate cagr. Free, accurate.',
    descZh: '复合年增长率计算，免费准确。',
  },

  'capital-gains-tax-calculator': {
    category: 'finance',
    shortTitleEn: 'Capital Gains Tax Calculator',
    shortTitleZh: '资本利得税计算器',
    descEn: 'Calculate capital gains tax. Free, accurate.',
    descZh: '资本利得税计算，免费准确。',
  },

  'car-loan-calculator': {
    category: 'finance',
    shortTitleEn: 'Car Loan Calculator',
    shortTitleZh: '车贷计算器',
    descEn: 'Calculate car loan. Free, accurate.',
    descZh: '汽车贷款计算，免费准确。',
  },

  'compound-interest-calculator': {
    category: 'finance',
    shortTitleEn: 'Compound Interest Calculator',
    shortTitleZh: '复利计算器',
    descEn: 'Calculate compound interest. Free, accurate.',
    descZh: '复利计算，免费准确。',
  },

  'credit-card-emi-calculator': {
    category: 'finance',
    shortTitleEn: 'Credit Card EMI Calculator',
    shortTitleZh: '信用卡分期EMI计算器',
    descEn: 'Calculate credit card emi. Free, accurate.',
    descZh: '信用卡分期计算，免费准确。',
  },

  'cryptocurrency-calculator': {
    category: 'finance',
    shortTitleEn: 'Cryptocurrency Calculator',
    shortTitleZh: '加密货币计算器',
    descEn: 'Calculate cryptocurrency. Free, accurate.',
    descZh: '加密货币计算，免费准确。',
  },

  'currency-converter': {
    category: 'finance',
    shortTitleEn: 'Currency Converter',
    shortTitleZh: '货币转换器',
    descEn: 'Calculate currency converter. Free, accurate.',
    descZh: '货币汇率换算，免费准确。',
  },

  'demat-charges-calculator': {
    category: 'finance',
    shortTitleEn: 'Demat Account Charges Calculator',
    shortTitleZh: 'Demat账户费用计算器',
    descEn: 'Calculate demat charges. Free, accurate.',
    descZh: '证券账户费用计算，免费准确。',
  },

  'discount-calculator': {
    category: 'finance',
    shortTitleEn: 'Discount Calculator',
    shortTitleZh: '折扣计算器',
    descEn: 'Calculate discount. Free, accurate.',
    descZh: '折扣计算，免费准确。',
  },

  'education-loan-calculator': {
    category: 'finance',
    shortTitleEn: 'Education Loan Calculator',
    shortTitleZh: '教育贷款计算器',
    descEn: 'Calculate education loan. Free, accurate.',
    descZh: '教育贷款计算，免费准确。',
  },

  'education-savings-calculator': {
    category: 'finance',
    shortTitleEn: 'Education Savings Calculator',
    shortTitleZh: '教育储蓄计算器',
    descEn: 'Calculate education savings. Free, accurate.',
    descZh: '教育储蓄计算，免费准确。',
  },

  'effective-interest-rate-calculator': {
    category: 'finance',
    shortTitleEn: 'Effective Interest Rate Calculator',
    shortTitleZh: '有效利率计算器',
    descEn: 'Calculate effective interest rate. Free, accurate.',
    descZh: '实际利率计算，免费准确。',
  },

  'emi-calculator': {
    category: 'finance',
    shortTitleEn: 'EMI Calculator',
    shortTitleZh: 'EMI 计算器',
    descEn: 'Calculate emi. Free, accurate.',
    descZh: '分期付款计算，免费准确。',
  },

  'employment-pension-calculator': {
    category: 'finance',
    shortTitleEn: 'Employment Pension Calculator',
    shortTitleZh: '职工养老保险计算器',
    descEn: 'Calculate employment pension. Free, accurate.',
    descZh: '企业年金计算，免费准确。',
  },

  'estate-tax-calculator': {
    category: 'finance',
    shortTitleEn: 'Estate Tax Calculator',
    shortTitleZh: '遗产税计算器',
    descEn: 'Calculate estate tax. Free, accurate.',
    descZh: '遗产税计算，免费准确。',
  },

  'fd-maturity-calculator': {
    category: 'finance',
    shortTitleEn: 'FD Maturity Calculator',
    shortTitleZh: '定期存款到期计算器',
    descEn: 'Calculate fd maturity. Free, accurate.',
    descZh: '定期存款到期计算，免费准确。',
  },

  'fd-rd-calculator': {
    category: 'finance',
    shortTitleEn: 'Term Deposit & Savings Calculator',
    shortTitleZh: '定期存款与储蓄计算器',
    descEn: 'Calculate fd rd. Free, accurate.',
    descZh: '定存对比计算，免费准确。',
  },

  'gold-price-calculator': {
    category: 'finance',
    shortTitleEn: 'Gold Price Calculator',
    shortTitleZh: '黄金价格计算器',
    descEn: 'Calculate gold price. Free, accurate.',
    descZh: '黄金价格计算，免费准确。',
  },

  'gst-breakdown-calculator': {
    category: 'finance',
    shortTitleEn: 'GST Breakdown Calculator',
    shortTitleZh: 'GST税费明细计算器',
    descEn: 'Calculate gst breakdown. Free, accurate.',
    descZh: '商品服务税明细计算，免费准确。',
  },

  'gst-calculator': {
    category: 'finance',
    shortTitleEn: 'GST/VAT Calculator',
    shortTitleZh: 'GST/增值税计算器',
    descEn: 'Calculate gst. Free, accurate.',
    descZh: '商品服务税计算，免费准确。',
  },

  'gst-invoice-generator': {
    category: 'finance',
    shortTitleEn: 'GST Invoice Generator',
    shortTitleZh: 'GST发票生成器',
    descEn: 'Calculate gst invoice generator. Free, accurate.',
    descZh: '商品服务税发票计算，免费准确。',
  },

  'home-loan-affordability-calculator': {
    category: 'finance',
    shortTitleEn: 'Home Loan Affordability Calculator',
    shortTitleZh: '购房负担能力计算器',
    descEn: 'Calculate home loan affordability. Free, accurate.',
    descZh: '房贷可负担性计算，免费准确。',
  },

  'home-loan-emi-calculator': {
    category: 'finance',
    shortTitleEn: 'Home Loan EMI Calculator',
    shortTitleZh: '房贷月供计算器',
    descEn: 'Calculate home loan emi. Free, accurate.',
    descZh: '房贷分期计算，免费准确。',
  },

  'home-loan-prepayment-calculator': {
    category: 'finance',
    shortTitleEn: 'Home Loan Prepayment Calculator',
    shortTitleZh: '房贷提前还款计算器',
    descEn: 'Calculate home loan prepayment. Free, accurate.',
    descZh: '房贷提前还款计算，免费准确。',
  },

  'housing-allowance-calculator': {
    category: 'finance',
    shortTitleEn: 'Housing Allowance Calculator',
    shortTitleZh: '住房公积金计算器',
    descEn: 'Calculate housing allowance. Free, accurate.',
    descZh: '住房补贴计算，免费准确。',
  },

  'income-tax-calculator': {
    category: 'finance',
    shortTitleEn: 'Income Tax Calculator',
    shortTitleZh: '个人所得税计算器',
    descEn: 'Calculate income tax. Free, accurate.',
    descZh: '所得税计算，免费准确。',
  },

  'income-tax-calculator-india': {
    category: 'finance',
    shortTitleEn: 'Income Tax Calculator India',
    shortTitleZh: '印度个人所得税计算器',
    descEn: 'Calculate income tax india. Free, accurate.',
    descZh: '印度所得税计算，免费准确。',
  },

  'income-tax-estimator': {
    category: 'finance',
    shortTitleEn: 'Income Tax Estimator',
    shortTitleZh: '个人所得税估算器',
    descEn: 'Calculate income tax. Free, accurate.',
    descZh: '所得税计算，免费准确。',
  },

  'inflation-calculator': {
    category: 'finance',
    shortTitleEn: 'Inflation Calculator',
    shortTitleZh: '通货膨胀计算器',
    descEn: 'Calculate inflation. Free, accurate.',
    descZh: '通货膨胀计算，免费准确。',
  },

  'land-price-estimator': {
    category: 'finance',
    shortTitleEn: 'Land Price Estimator',
    shortTitleZh: '土地价格评估器',
    descEn: 'Calculate land price. Free, accurate.',
    descZh: '土地价格计算，免费准确。',
  },

  'loan-amortization-calculator': {
    category: 'finance',
    shortTitleEn: 'Loan Amortization Calculator',
    shortTitleZh: '贷款还款计划表计算器',
    descEn: 'Calculate loan amortization. Free, accurate.',
    descZh: '贷款摊销计算，免费准确。',
  },

  'loan-balance-transfer-calculator': {
    category: 'finance',
    shortTitleEn: 'Loan Balance Transfer Calculator',
    shortTitleZh: '贷款转账计算器',
    descEn: 'Calculate loan balance transfer. Free, accurate.',
    descZh: '贷款转移计算，免费准确。',
  },

  'loan-comparison-calculator': {
    category: 'finance',
    shortTitleEn: 'Loan Comparison Calculator',
    shortTitleZh: '贷款对比计算器',
    descEn: 'Calculate loan comparison. Free, accurate.',
    descZh: '贷款对比计算，免费准确。',
  },

  'loan-eligibility-calculator': {
    category: 'finance',
    shortTitleEn: 'Loan Eligibility Calculator',
    shortTitleZh: '贷款资格计算器',
    descEn: 'Calculate loan eligibility. Free, accurate.',
    descZh: '贷款资格计算，免费准确。',
  },

  'loan-refinance-calculator': {
    category: 'finance',
    shortTitleEn: 'Loan Refinance Calculator',
    shortTitleZh: '贷款再融资计算器',
    descEn: 'Calculate loan refinance. Free, accurate.',
    descZh: '贷款转贷计算，免费准确。',
  },

  'loan-vs-lease-calculator': {
    category: 'finance',
    shortTitleEn: 'Loan vs Lease Calculator',
    shortTitleZh: '贷款vs租赁比较器',
    descEn: 'Calculate loan vs lease. Free, accurate.',
    descZh: '贷款对比租赁计算，免费准确。',
  },

  'lumpsum-calculator': {
    category: 'finance',
    shortTitleEn: 'Lumpsum Calculator',
    shortTitleZh: '一次性投资计算器',
    descEn: 'Calculate lumpsum. Free, accurate.',
    descZh: '整存整取计算，免费准确。',
  },

  'markup-margin-calculator': {
    category: 'finance',
    shortTitleEn: 'Markup Margin Calculator',
    shortTitleZh: '加价利润率计算器',
    descEn: 'Calculate markup margin. Free, accurate.',
    descZh: '加成率计算，免费准确。',
  },

  'medicare-premium-calculator': {
    category: 'finance',
    shortTitleEn: 'Medicare Premium Calculator',
    shortTitleZh: '联邦医疗保险保费计算器',
    descEn: 'Calculate medicare premium. Free, accurate.',
    descZh: '医疗保险费计算，免费准确。',
  },

  'monthly-budget-planner': {
    category: 'finance',
    shortTitleEn: 'Monthly Budget Planner',
    shortTitleZh: '月度预算规划器',
    descEn: 'Calculate monthly budget planner. Free, accurate.',
    descZh: '月度预算计算，免费准确。',
  },

  'mortgage-calculator': {
    category: 'finance',
    shortTitleEn: 'Mortgage Calculator',
    shortTitleZh: '房贷计算器',
    descEn: 'Calculate mortgage. Free, accurate.',
    descZh: '房贷计算，免费准确。',
  },

  'mutual-fund-calculator': {
    category: 'finance',
    shortTitleEn: 'Mutual Fund Returns Calculator',
    shortTitleZh: '共同基金回报计算器',
    descEn: 'Calculate mutual fund. Free, accurate.',
    descZh: '共同基金计算，免费准确。',
  },

  'national-pension-calculator': {
    category: 'finance',
    shortTitleEn: 'National Pension Calculator',
    shortTitleZh: '国民年金计算器',
    descEn: 'Calculate national pension. Free, accurate.',
    descZh: '国民年金计算，免费准确。',
  },

  'net-worth-calculator': {
    category: 'finance',
    shortTitleEn: 'Net Worth Calculator',
    shortTitleZh: '净资产计算器',
    descEn: 'Calculate net worth. Free, accurate.',
    descZh: '净资产计算，免费准确。',
  },

  'pension-fund-calculator': {
    category: 'finance',
    shortTitleEn: 'Public Pension Fund Calculator',
    shortTitleZh: '公共养老金计算器',
    descEn: 'Calculate pension fund. Free, accurate.',
    descZh: '养老基金计算，免费准确。',
  },

  'percentage-calculator': {
    category: 'finance',
    shortTitleEn: 'Percentage Calculator',
    shortTitleZh: '百分比计算器',
    descEn: 'Calculate percentage. Free, accurate.',
    descZh: '百分比统计计算，免费准确。',
  },

  'property-purchase-cost-calculator': {
    category: 'finance',
    shortTitleEn: 'Property Purchase Cost Calculator',
    shortTitleZh: '房产购买成本计算器',
    descEn: 'Calculate property purchase cost. Free, accurate.',
    descZh: '房产购置成本计算，免费准确。',
  },

  'property-stamp-duty-calculator': {
    category: 'finance',
    shortTitleEn: 'Property Stamp Duty Calculator',
    shortTitleZh: '房产印花税计算器',
    descEn: 'Calculate property stamp duty. Free, accurate.',
    descZh: '房产印花税计算，免费准确。',
  },

  'rent-vs-buy-calculator': {
    category: 'finance',
    shortTitleEn: 'Rent vs Buy Calculator',
    shortTitleZh: '租房买房对比计算器',
    descEn: 'Calculate rent vs buy. Free, accurate.',
    descZh: '租房对比买房计算，免费准确。',
  },

  'retirement-calculator': {
    category: 'finance',
    shortTitleEn: 'Retirement Savings Calculator',
    shortTitleZh: '退休储蓄计算器',
    descEn: 'Calculate retirement. Free, accurate.',
    descZh: '退休金规划计算，免费准确。',
  },

  'roi-calculator': {
    category: 'finance',
    shortTitleEn: 'ROI Calculator',
    shortTitleZh: 'ROI 投资回报率计算器',
    descEn: 'Calculate roi. Free, accurate.',
    descZh: '投资回报率计算，免费准确。',
  },

  'salary-breakdown-calculator': {
    category: 'finance',
    shortTitleEn: 'Salary Breakdown Calculator',
    shortTitleZh: '工资拆分计算器',
    descEn: 'Calculate salary breakdown. Free, accurate.',
    descZh: '薪资明细计算，免费准确。',
  },

  'salary-calculator': {
    category: 'finance',
    shortTitleEn: 'Salary Calculator (Gross to Net)',
    shortTitleZh: '薪资计算器（税前转税后）',
    descEn: 'Calculate salary. Free, accurate.',
    descZh: '薪资计算，免费准确。',
  },

  'salary-hike-calculator': {
    category: 'finance',
    shortTitleEn: 'Salary Hike Calculator',
    shortTitleZh: '涨薪计算器',
    descEn: 'Calculate salary hike. Free, accurate.',
    descZh: '加薪计算，免费准确。',
  },

  'salary-tax-calculator': {
    category: 'finance',
    shortTitleEn: 'Salary Tax Calculator',
    shortTitleZh: '工资税计算器',
    descEn: 'Calculate salary tax. Free, accurate.',
    descZh: '薪资税计算，免费准确。',
  },

  'savings-certificate-calculator': {
    category: 'finance',
    shortTitleEn: 'Savings Certificate Calculator',
    shortTitleZh: '储蓄券计算器',
    descEn: 'Calculate savings certificate. Free, accurate.',
    descZh: '储蓄债券计算，免费准确。',
  },

  'savings-goal-calculator': {
    category: 'finance',
    shortTitleEn: 'Savings Goal Calculator',
    shortTitleZh: '储蓄目标计算器',
    descEn: 'Calculate savings goal. Free, accurate.',
    descZh: '储蓄目标计算，免费准确。',
  },

  'severance-pay-calculator': {
    category: 'finance',
    shortTitleEn: 'Severance Pay Calculator',
    shortTitleZh: '遣散费计算器',
    descEn: 'Calculate severance pay. Free, accurate.',
    descZh: '遣散费计算，免费准确。',
  },

  'share-market-calculator': {
    category: 'finance',
    shortTitleEn: 'Share Market Calculator',
    shortTitleZh: '股票收益计算器',
    descEn: 'Calculate share market. Free, accurate.',
    descZh: '股票市场计算，免费准确。',
  },

  'simple-interest-calculator': {
    category: 'finance',
    shortTitleEn: 'Simple Interest Calculator',
    shortTitleZh: '单利计算器',
    descEn: 'Calculate simple interest. Free, accurate.',
    descZh: '单利计算，免费准确。',
  },

  'simple-interest-vs-compound-interest': {
    category: 'finance',
    shortTitleEn: 'Simple Interest vs Compound Interest Calculator',
    shortTitleZh: '单利与复利对比计算器',
    descEn: 'Calculate simple interest vs compound interest. Free, accurate.',
    descZh: '单利对比复利计算，免费准确。',
  },

  'sip-calculator': {
    category: 'finance',
    shortTitleEn: 'SIP Calculator',
    shortTitleZh: '定投计算器',
    descEn: 'Calculate sip. Free, accurate.',
    descZh: '定投计划计算，免费准确。',
  },

  'social-security-calculator': {
    category: 'finance',
    shortTitleEn: 'Social Security Calculator',
    shortTitleZh: '社会保障计算器',
    descEn: 'Calculate social security. Free, accurate.',
    descZh: '社保计算，免费准确。',
  },

  'step-up-sip-calculator': {
    category: 'finance',
    shortTitleEn: 'StepUp SIP Calculator',
    shortTitleZh: '递增SIP计算器',
    descEn: 'Calculate step up sip. Free, accurate.',
    descZh: '递增定投计算，免费准确。',
  },

  'stock-bonus-calculator': {
    category: 'finance',
    shortTitleEn: 'Stock Bonus & Rights Calculator',
    shortTitleZh: '股票分红送股计算器',
    descEn: 'Calculate stock bonus. Free, accurate.',
    descZh: '股票分红计算，免费准确。',
  },

  'swp-calculator': {
    category: 'finance',
    shortTitleEn: 'SWP Calculator',
    shortTitleZh: 'SWP取款计算器',
    descEn: 'Calculate swp. Free, accurate.',
    descZh: '系统撤回计算，免费准确。',
  },

  'take-home-salary-calculator': {
    category: 'finance',
    shortTitleEn: 'Take Home Salary Calculator',
    shortTitleZh: '到手工资计算器',
    descEn: 'Calculate take home salary. Free, accurate.',
    descZh: '到手工资计算，免费准确。',
  },

  'tip-calculator': {
    category: 'finance',
    shortTitleEn: 'Tip Calculator',
    shortTitleZh: '小费计算器',
    descEn: 'Calculate tip. Free, accurate.',
    descZh: '小费计算，免费准确。',
  },

  'vat-calculator': {
    category: 'finance',
    shortTitleEn: 'VAT Calculator',
    shortTitleZh: '增值税计算器',
    descEn: 'Calculate vat. Free, accurate.',
    descZh: '增值税计算，免费准确。',
  },

  'vehicle-loan-calculator': {
    category: 'finance',
    shortTitleEn: 'Vehicle Loan Calculator',
    shortTitleZh: '汽车贷款计算器',
    descEn: 'Calculate vehicle loan. Free, accurate.',
    descZh: '车辆贷款计算，免费准确。',
  },

  'vehicle-tax-calculator': {
    category: 'finance',
    shortTitleEn: 'Vehicle Tax Calculator',
    shortTitleZh: '车辆购置税计算器',
    descEn: 'Calculate vehicle tax. Free, accurate.',
    descZh: '车辆税计算，免费准确。',
  },

  'withholding-tax-calculator': {
    category: 'finance',
    shortTitleEn: 'Withholding Tax Calculator',
    shortTitleZh: '工资个税计算器',
    descEn: 'Calculate withholding tax. Free, accurate.',
    descZh: '预扣税计算，免费准确。',
  },

  'blood-pressure-tracker': {
    category: 'health',
    shortTitleEn: 'Blood Pressure Tracker & Log',
    shortTitleZh: '血压追踪记录',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '血压记录器，免费准确。',
  },

  'bmi-calculator': {
    category: 'health',
    shortTitleEn: 'BMI Calculator',
    shortTitleZh: 'BMI 计算器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '体质指数计算器，免费准确。',
  },

  'bmi-calculator-kids': {
    category: 'health',
    shortTitleEn: 'BMI Calculator for Kids',
    shortTitleZh: '儿童BMI计算器',
    descEn: 'Calculate children\'s BMI with age-specific standards.',
    descZh: '根据儿童年龄标准计算BMI。',
  },

  'bmi-calculator-men': {
    category: 'health',
    shortTitleEn: 'BMI Calculator for Men',
    shortTitleZh: '男性BMI计算器',
    descEn: 'Calculate men\'s BMI based on standard.',
    descZh: '根据身高和体重计算男性体质指数（BMI），评估健康体重范围。',
  },

  'bmi-calculator-women': {
    category: 'health',
    shortTitleEn: 'BMI Calculator for Women',
    shortTitleZh: '女性BMI计算器',
    descEn: 'Calculate women\'s BMI based on standard.',
    descZh: '根据身高和体重计算女性体质指数（BMI），评估健康体重范围。',
  },

  'bmr-calculator': {
    category: 'health',
    shortTitleEn: 'BMR Calculator',
    shortTitleZh: '基础代谢率计算器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '基础代谢率计算器，免费准确。',
  },

  'body-fat-calculator': {
    category: 'health',
    shortTitleEn: 'Body Fat Percentage Calculator',
    shortTitleZh: '体脂率计算器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '体脂率计算器，免费准确。',
  },

  'calorie-calculator': {
    category: 'health',
    shortTitleEn: 'Calorie Calculator',
    shortTitleZh: '热量计算器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '卡路里计算器，免费准确。',
  },

  'food-calorie-database': {
    category: 'health',
    shortTitleEn: 'Food Calorie Database',
    shortTitleZh: '食物热量查询',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'heart-rate-zone-calculator': {
    category: 'health',
    shortTitleEn: 'Heart Rate Zone Calculator',
    shortTitleZh: '心率区间计算器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '心率区间计算器，免费准确。',
  },

  'ideal-weight-calculator': {
    category: 'health',
    shortTitleEn: 'Ideal Weight Calculator',
    shortTitleZh: '理想体重计算器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '标准体重计算器，免费准确。',
  },

  'period-ovulation-calculator': {
    category: 'health',
    shortTitleEn: 'Period & Ovulation Calculator',
    shortTitleZh: '月经与排卵期计算器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '生理期排卵计算器，免费准确。',
  },

  'pregnancy-calculator': {
    category: 'health',
    shortTitleEn: 'Pregnancy Due Date Calculator',
    shortTitleZh: '预产期计算器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '孕期计算器，免费准确。',
  },

  'sleep-calculator': {
    category: 'health',
    shortTitleEn: 'Sleep Calculator',
    shortTitleZh: '睡眠计算器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '睡眠计算器，免费准确。',
  },

  'tdee-macro-calculator': {
    category: 'health',
    shortTitleEn: 'TDEE & Macro Calculator',
    shortTitleZh: 'TDEE 与营养素计算器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '每日热量计算器，免费准确。',
  },

  'water-intake-calculator': {
    category: 'health',
    shortTitleEn: 'Daily Water Intake Calculator',
    shortTitleZh: '每日饮水量计算器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '饮水量计算器，免费准确。',
  },

  'cat-age-calculator': {
    category: 'other',
    shortTitleEn: 'Cat Age Calculator',
    shortTitleZh: '猫咪年龄换算器',
    descEn: 'Convert cat age to human years.',
    descZh: '将猫咪年龄换算为人类年龄。',
  },

  'countdown-timer': {
    category: 'other',
    shortTitleEn: 'Countdown Timer',
    shortTitleZh: '倒计时器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '倒计时器，免费准确。',
  },

  'dog-age-calculator': {
    category: 'other',
    shortTitleEn: 'Dog Age Calculator',
    shortTitleZh: '狗狗年龄计算器',
    descEn: 'Convert dog age to human years.',
    descZh: '将狗狗年龄换算为人类年龄。',
  },

  'hashtag-generator': {
    category: 'other',
    shortTitleEn: 'Hashtag Generator',
    shortTitleZh: '话题标签生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '话题标签生成器，免费准确。',
  },

  'meta-tag-generator': {
    category: 'other',
    shortTitleEn: 'Meta Tag Generator',
    shortTitleZh: 'Meta标签生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: 'Meta标签生成器，免费准确。',
  },

  'og-preview-tester': {
    category: 'other',
    shortTitleEn: 'Open Graph Preview Tester',
    shortTitleZh: 'OG预览测试工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '社交预览测试工具，免费准确。',
  },

  'pomodoro-timer': {
    category: 'other',
    shortTitleEn: 'Pomodoro Timer',
    shortTitleZh: '番茄钟计时器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'privacy-policy-generator': {
    category: 'other',
    shortTitleEn: 'Privacy Policy Generator',
    shortTitleZh: '隐私政策生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '隐私政策生成器，免费准确。',
  },

  'random-generator': {
    category: 'other',
    shortTitleEn: 'Random Generator',
    shortTitleZh: '随机生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '随机数生成器，免费准确。',
  },

  'resume-builder': {
    category: 'other',
    shortTitleEn: 'Resume Builder',
    shortTitleZh: '简历制作工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'robots-txt-generator': {
    category: 'other',
    shortTitleEn: 'Robots.txt Generator',
    shortTitleZh: 'Robots.txt生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: 'Robots文件生成器，免费准确。',
  },

  'stopwatch': {
    category: 'other',
    shortTitleEn: 'Online Stopwatch',
    shortTitleZh: '在线秒表',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'youtube-title-generator': {
    category: 'other',
    shortTitleEn: 'YouTube Title and Description Generator',
    shortTitleZh: 'YouTube标题描述生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '视频标题生成器，免费准确。',
  },

  'ai-content-detector': {
    category: 'text-tools',
    shortTitleEn: 'AI Content Detector',
    shortTitleZh: 'AI内容检测器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'anagram-generator': {
    category: 'text-tools',
    shortTitleEn: 'Anagram Generator',
    shortTitleZh: '字母重排生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '字谜生成器，免费准确。',
  },

  'ascii-art-generator': {
    category: 'text-tools',
    shortTitleEn: 'ASCII Art Generator',
    shortTitleZh: 'ASCII艺术生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '字符画生成器，免费准确。',
  },

  'bullets-to-paragraph': {
    category: 'text-tools',
    shortTitleEn: 'Bullets to Paragraph Converter',
    shortTitleZh: '项目符号转段落工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '列表转段落工具，免费准确。',
  },

  'case-converter': {
    category: 'text-tools',
    shortTitleEn: 'Case Converter',
    shortTitleZh: '大小写转换器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '大小写转换器，免费准确。',
  },

  'csv-to-json': {
    category: 'text-tools',
    shortTitleEn: 'CSV to JSON',
    shortTitleZh: 'CSV 转 JSON - 文本工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: 'CSV转JSON工具，免费准确。',
  },

  'essay-counter-readability-analyzer': {
    category: 'text-tools',
    shortTitleEn: 'Essay Readability Analyzer',
    shortTitleZh: '文章可读性分析器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'essay-outline-builder': {
    category: 'text-tools',
    shortTitleEn: 'Essay Outline Builder',
    shortTitleZh: '论文大纲生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'fancy-text-generator': {
    category: 'text-tools',
    shortTitleEn: 'Fancy Text Generator',
    shortTitleZh: '花体文字生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '艺术字体生成器，免费准确。',
  },

  'headline-caption-scorer': {
    category: 'text-tools',
    shortTitleEn: 'Headline Caption Scorer',
    shortTitleZh: '标题文案评分器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'letter-generator': {
    category: 'text-tools',
    shortTitleEn: 'Letter Generator',
    shortTitleZh: '信件生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '字母生成器，免费准确。',
  },

  'linkedin-post-formatter': {
    category: 'text-tools',
    shortTitleEn: 'LinkedIn Post Formatter',
    shortTitleZh: 'LinkedIn帖子格式化工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'lorem-ipsum-generator': {
    category: 'text-tools',
    shortTitleEn: 'Lorem Ipsum Generator',
    shortTitleZh: 'Lorem Ipsum 生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '占位文本生成器，免费准确。',
  },

  'palindrome-checker': {
    category: 'text-tools',
    shortTitleEn: 'Palindrome Checker',
    shortTitleZh: '回文检测工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'plagiarism-checker': {
    category: 'text-tools',
    shortTitleEn: 'Plagiarism Checker',
    shortTitleZh: '抄袭检测工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'readability-score-checker': {
    category: 'text-tools',
    shortTitleEn: 'Readability Score Checker',
    shortTitleZh: '可读性评分检测器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'reading-time-calculator': {
    category: 'text-tools',
    shortTitleEn: 'Reading Time Calculator',
    shortTitleZh: '阅读时间计算器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '阅读时间计算器，免费准确。',
  },

  'remove-duplicate-lines': {
    category: 'text-tools',
    shortTitleEn: 'Remove Duplicate Lines',
    shortTitleZh: '删除重复行工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'script-to-unicode': {
    category: 'text-tools',
    shortTitleEn: 'Script to Unicode Converter',
    shortTitleZh: '文字转Unicode工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'social-media-bio-generator': {
    category: 'text-tools',
    shortTitleEn: 'Social Media Bio Generator',
    shortTitleZh: '社交媒体简介生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '社交媒体简介生成器，免费准确。',
  },

  'text-compare-tool': {
    category: 'text-tools',
    shortTitleEn: 'Text Compare Tool',
    shortTitleZh: '文本对比工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'text-diff': {
    category: 'text-tools',
    shortTitleEn: 'Text Diff',
    shortTitleZh: '文本差异 - 文本工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'text-encryption': {
    category: 'text-tools',
    shortTitleEn: 'Text Encryption and Decryption',
    shortTitleZh: '文本加解密工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'text-repeater': {
    category: 'text-tools',
    shortTitleEn: 'Text Repeater',
    shortTitleZh: '文本重复器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'text-sorter': {
    category: 'text-tools',
    shortTitleEn: 'Text Sorter',
    shortTitleZh: '文本排序工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'text-to-handwriting': {
    category: 'text-tools',
    shortTitleEn: 'Text to Handwriting Generator',
    shortTitleZh: '文字转手写体生成器',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'text-to-slug': {
    category: 'text-tools',
    shortTitleEn: 'Text to Slug',
    shortTitleZh: '文本转 Slug 链接',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'text-to-speech': {
    category: 'text-tools',
    shortTitleEn: 'Text to Speech',
    shortTitleZh: '文字转语音工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'word-counter': {
    category: 'text-tools',
    shortTitleEn: 'Word Counter',
    shortTitleZh: '字数统计 - 文字工具',
    descEn: 'Free online calculation tool for everyday use.',
    descZh: '在线实用工具，免费准确。',
  },

  'file-hash-generator': {
    category: 'hash-tools',
    shortTitleEn: 'File Hash Generator',
    shortTitleZh: '文件哈希生成器',
    descEn: 'Calculate hashes for any file locally.',
    descZh: '在本地计算任意文件的哈希值。',
  },

  'hmac-generator': {
    category: 'hash-tools',
    shortTitleEn: 'HMAC Generator',
    shortTitleZh: 'HMAC 生成器',
    descEn: 'Generate HMAC signatures for message auth.',
    descZh: '生成 HMAC 签名用于消息认证。',
  },

  'md5-hash-generator': {
    category: 'hash-tools',
    shortTitleEn: 'MD5 Hash Generator',
    shortTitleZh: 'MD5 哈希生成器',
    descEn: 'Generate MD5 hash from text. 100% client-side.',
    descZh: '即时生成 MD5 哈希值，纯前端运行。',
  },

  'sha1-hash-generator': {
    category: 'hash-tools',
    shortTitleEn: 'SHA-1 Hash Generator',
    shortTitleZh: 'SHA-1 哈希生成器',
    descEn: 'Generate SHA-1 hash from text. 100% client-side.',
    descZh: '即时生成 SHA-1 哈希值，纯前端运行。',
  },

  'sha256-hash-generator': {
    category: 'hash-tools',
    shortTitleEn: 'SHA-256 Hash Generator',
    shortTitleZh: 'SHA-256 哈希生成器',
    descEn: 'Generate SHA-256 hash from text or files.',
    descZh: '从文本或文件生成 SHA-256 哈希值。',
  },

  'sha512-hash-generator': {
    category: 'hash-tools',
    shortTitleEn: 'SHA-512 Hash Generator',
    shortTitleZh: 'SHA-512 哈希生成器',
    descEn: 'Generate SHA-512 hash from text. 100% client-side.',
    descZh: '即时生成 SHA-512 哈希值，纯前端运行。',
  },

  'image-color-palette': {
    category: 'image-tools',
    shortTitleEn: 'Image Color Palette',
    shortTitleZh: '图片取色',
    descEn: 'Extract colors from images in your browser. No upload.',
    descZh: '在浏览器内取色图片，无需上传。',
  },

  'image-compressor': {
    category: 'image-tools',
    shortTitleEn: 'Image Compressor',
    shortTitleZh: '图片压缩',
    descEn: 'Compress images in your browser. No upload.',
    descZh: '在浏览器内压缩图片，无需上传。',
  },

  'image-converter': {
    category: 'image-tools',
    shortTitleEn: 'Image Converter',
    shortTitleZh: '图片格式转换',
    descEn: 'Convert images in your browser. No upload.',
    descZh: '在浏览器内格式转换图片，无需上传。',
  },

  'image-cropper': {
    category: 'image-tools',
    shortTitleEn: 'Image Cropper',
    shortTitleZh: '图片裁剪',
    descEn: 'Crop images in your browser. No upload.',
    descZh: '在浏览器内裁剪图片，无需上传。',
  },

  'image-resizer': {
    category: 'image-tools',
    shortTitleEn: 'Image Resizer',
    shortTitleZh: '图片缩放',
    descEn: 'Resize images in your browser. No upload.',
    descZh: '在浏览器内缩放图片，无需上传。',
  },

  'image-watermark': {
    category: 'image-tools',
    shortTitleEn: 'Image Watermark',
    shortTitleZh: '图片水印',
    descEn: 'Watermark images in your browser. No upload.',
    descZh: '在浏览器内水印图片，无需上传。',
  },

  'pdf-compressor': {
    category: 'pdf-tools',
    shortTitleEn: 'PDF Compressor',
    shortTitleZh: 'PDF 压缩',
    descEn: 'Compress PDF files online for free.',
    descZh: '在线压缩 PDF 文件，免费使用。',
  },

  'pdf-rotator': {
    category: 'pdf-tools',
    shortTitleEn: 'PDF Rotator',
    shortTitleZh: 'PDF 旋转',
    descEn: 'Rotate PDF files online for free.',
    descZh: '在线旋转 PDF 文件，免费使用。',
  },

  'pdf-split-merge': {
    category: 'pdf-tools',
    shortTitleEn: 'PDF Split/Merge',
    shortTitleZh: 'PDF 拆分/合并',
    descEn: 'Split/merge PDF files online for free.',
    descZh: '在线拆分/合并 PDF 文件，免费使用。',
  },

  'pdf-text-extractor': {
    category: 'pdf-tools',
    shortTitleEn: 'PDF Text Extractor',
    shortTitleZh: 'PDF 文本提取',
    descEn: 'Extract text from PDF files online for free.',
    descZh: '在线提取文本 PDF 文件，免费使用。',
  },

  'pdf-to-image': {
    category: 'pdf-tools',
    shortTitleEn: 'PDF to Image',
    shortTitleZh: 'PDF 转图片',
    descEn: 'Convert PDF files online for free.',
    descZh: '在线转图片 PDF 文件，免费使用。',
  },

  'area-chart-builder': {
    category: 'charts',
    shortTitleEn: 'Area Chart Builder',
    shortTitleZh: '面积图生成器',
    descEn: 'Create area chart from your data. Export as PNG or SVG.',
    descZh: '根据数据创建面积图，可导出为PNG或SVG。',
  },

  'bar-graph-generator': {
    category: 'charts',
    shortTitleEn: 'Bar Graph Generator',
    shortTitleZh: '柱状图生成器',
    descEn: 'Create bar graph from your data. Export as PNG or SVG.',
    descZh: '根据数据创建柱状图，可导出为PNG或SVG。',
  },

  'bubble-chart-maker': {
    category: 'charts',
    shortTitleEn: 'Bubble Chart Maker',
    shortTitleZh: '气泡图生成器',
    descEn: 'Create bubble chart from your data. Export as PNG or SVG.',
    descZh: '根据数据创建气泡图，可导出为PNG或SVG。',
  },

  'histogram-generator': {
    category: 'charts',
    shortTitleEn: 'Histogram Generator',
    shortTitleZh: '直方图生成器',
    descEn: 'Create histogram from your data. Export as PNG or SVG.',
    descZh: '根据数据创建直方图，可导出为PNG或SVG。',
  },

  'line-chart-creator': {
    category: 'charts',
    shortTitleEn: 'Line Chart Creator',
    shortTitleZh: '折线图生成器',
    descEn: 'Create line chart from your data. Export as PNG or SVG.',
    descZh: '根据数据创建折线图，可导出为PNG或SVG。',
  },

  'pie-chart-maker': {
    category: 'charts',
    shortTitleEn: 'Pie Chart Maker',
    shortTitleZh: '饼图生成器',
    descEn: 'Create pie chart from your data. Export as PNG or SVG.',
    descZh: '根据数据创建饼图，可导出为PNG或SVG。',
  },

  '2048-game': {
    category: 'games',
    shortTitleEn: '2048 Game',
    shortTitleZh: '2048 游戏',
    descEn: 'Play 2048 online for free. No download.',
    descZh: '经典数字滑块游戏，合并相同数字挑战2048目标。',
  },

  'minesweeper': {
    category: 'games',
    shortTitleEn: 'Minesweeper',
    shortTitleZh: '扫雷',
    descEn: 'Play Minesweeper online for free. No download.',
    descZh: '经典扫雷游戏，三种难度可选，支持右键标记地雷。',
  },

  'sliding-puzzle': {
    category: 'games',
    shortTitleEn: 'Sliding Puzzle',
    shortTitleZh: '滑块拼图',
    descEn: 'Play Sliding puzzle online for free. No download.',
    descZh: '滑块拼图游戏，滑动方块还原原始图片或数字序列。',
  },

  'snake-game': {
    category: 'games',
    shortTitleEn: 'Snake Game',
    shortTitleZh: '贪吃蛇',
    descEn: 'Play Snake online for free. No download.',
    descZh: '经典贪吃蛇，控制方向吃食物得分，别撞墙或咬自己。',
  },

  'tic-tac-toe': {
    category: 'games',
    shortTitleEn: 'Tic Tac Toe',
    shortTitleZh: '井字棋',
    descEn: 'Play Tic-tac-toe online for free. No download.',
    descZh: '经典井字棋对战，与电脑或本地双人对战连成一线。',
  },

  'memory-match-game': {
    category: 'games',
    shortTitleEn: "Memory Match",
    shortTitleZh: "记忆翻牌",
    descEn: "Flip cards to find matching pairs and test your recall.",
    descZh: "翻开卡片找出相同配对，测试记忆力。",
  },
  'reaction-time-test': {
    category: 'games',
    shortTitleEn: "Reaction Time",
    shortTitleZh: "反应速度测试",
    descEn: "Measure how fast you react to a visual signal, in milliseconds.",
    descZh: "测量你对视觉信号的反应速度，单位为毫秒。",
  },
  'scatter-plot-generator': {
    category: 'charts',
    shortTitleEn: "Scatter Plot",
    shortTitleZh: "散点图生成器",
    descEn: "Plot x and y pairs and fit a trend line with R-squared.",
    descZh: "绘制 x、y 数据点并拟合趋势线，计算 R²。",
  },
  'image-flip-rotate': {
    category: 'image-tools',
    shortTitleEn: "Image Flip & Rotate",
    shortTitleZh: "图片旋转翻转",
    descEn: "Rotate or mirror an image in your browser and download it.",
    descZh: "在浏览器中旋转或镜像图片并下载。",
  },
  'pdf-page-reorder': {
    category: 'pdf-tools',
    shortTitleEn: "PDF Page Reorder",
    shortTitleZh: "PDF 页面排序",
    descEn: "Reorder, move or delete PDF pages and save a new file.",
    descZh: "重排、移动或删除 PDF 页面并另存为新文件。",
  },
  'crc32-calculator': {
    category: 'hash-tools',
    shortTitleEn: "CRC-32",
    shortTitleZh: "CRC-32 校验",
    descEn: "Compute the CRC-32 checksum of text, hex bytes or a file.",
    descZh: "计算文本、十六进制字节或文件的 CRC-32 校验值。",
  },
  'standard-deviation-calculator': {
    category: 'calculators',
    shortTitleEn: "Standard Deviation",
    shortTitleZh: "标准差计算器",
    descEn: "Mean, median, variance and standard deviation for a data set.",
    descZh: "计算数据集的均值、中位数、方差与标准差。",
  },
  'aspect-ratio-calculator': {
    category: 'calculators',
    shortTitleEn: "Aspect Ratio",
    shortTitleZh: "宽高比计算器",
    descEn: "Simplify a width to height ratio and scale it to a target.",
    descZh: "化简宽高比并按目标尺寸缩放。",
  },
  'curl-command-builder': {
    category: 'developer-tools',
    shortTitleEn: "curl Builder",
    shortTitleZh: "curl 命令生成器",
    descEn: "Assemble a correctly quoted curl command for any API request.",
    descZh: "为任意 API 请求拼装正确转义的 curl 命令。",
  },
  'email-extractor': {
    category: 'text-tools',
    shortTitleEn: "Contact Extractor",
    shortTitleZh: "联系方式提取",
    descEn: "Pull emails, URLs, phone numbers and IPs out of any text.",
    descZh: "从任意文本中提取邮箱、网址、电话与 IP。",
  },
};

/** 按 slug 获取卡片数据；未录入的 slug 返回 null */
export function getToolCardData(slug: string): ToolCardData | null {
  return toolCardData[slug] ?? null;
}

/** 根据语言取短标题：优先 shortTitle，缺失则回退到原 JSON */
export function getCardTitle(lang: 'en' | 'zh', slug: string, fallback: string): string {
  const d = toolCardData[slug];
  if (!d) return fallback;
  if (lang === 'en') return d.shortTitleEn || fallback;
  return d.shortTitleZh || fallback;
}

/** 根据语言取卡片简介 */
export function getCardDesc(lang: 'en' | 'zh', slug: string): string | null {
  const d = toolCardData[slug];
  if (!d) return null;
  return lang === 'en' ? d.descEn : d.descZh;
}