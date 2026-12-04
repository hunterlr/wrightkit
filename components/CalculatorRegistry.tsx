'use client';
import { useRef } from 'react';
import { _ } from '@/lib/i18n';
import { trackEvent } from '@/lib/analytics';
import dynamic from 'next/dynamic';




const EMICalculator = dynamic(() => import('./calculators/EMICalculator'));
const MortgageCalculator = dynamic(() => import('./calculators/MortgageCalculator'));
const LoanAmortizationCalculator = dynamic(() => import('./calculators/LoanAmortizationCalculator'));
const ROICalculator = dynamic(() => import('./calculators/ROICalculator'));
const PercentageCalculator = dynamic(() => import('./calculators/PercentageCalculator'));
const DiscountCalculator = dynamic(() => import('./calculators/DiscountCalculator'));
const TipCalculator = dynamic(() => import('./calculators/TipCalculator'));
const GSTCalculator = dynamic(() => import('./calculators/GSTCalculator'));
const BMICalculator = dynamic(() => import('./calculators/BMICalculator'));
const CalorieCalculator = dynamic(() => import('./calculators/CalorieCalculator'));
const SIPCalculator = dynamic(() => import('./calculators/SIPCalculator'));
const UnitConverter = dynamic(() => import('./calculators/UnitConverter'));
const WordCounter = dynamic(() => import('./calculators/WordCounter'));
const PregnancyCalculator = dynamic(() => import('./calculators/PregnancyCalculator'));
const BodyFatCalculator = dynamic(() => import('./calculators/BodyFatCalculator'));
const SalaryCalculator = dynamic(() => import('./calculators/SalaryCalculator'));
const CompoundInterestCalculator = dynamic(() => import('./calculators/CompoundInterestCalculator'));
const UUIDGenerator = dynamic(() => import('./calculators/UUIDGenerator'));
const SimpleInterestCalculator = dynamic(() => import('./calculators/SimpleInterestCalculator'));
const CAGRCalculator = dynamic(() => import('./calculators/CAGRCalculator'));
const FdRdCalculator = dynamic(() => import('./calculators/FdRdCalculator'));
const LoanComparisonCalculator = dynamic(() => import('./calculators/LoanComparisonCalculator'));
const MutualFundCalculator = dynamic(() => import('./calculators/MutualFundCalculator'));
const IdealWeightCalculator = dynamic(() => import('./calculators/IdealWeightCalculator'));
const WaterIntakeCalculator = dynamic(() => import('./calculators/WaterIntakeCalculator'));
const TDEECalculator = dynamic(() => import('./calculators/TDEECalculator'));
const HeartRateZoneCalculator = dynamic(() => import('./calculators/HeartRateZoneCalculator'));
const TemperatureConverter = dynamic(() => import('./calculators/TemperatureConverter'));
const JWTDecoder = dynamic(() => import('./calculators/JWTDecoder'));
// Batch 2: Finance (8)
const IncomeTaxCalculator = dynamic(() => import('./calculators/IncomeTaxCalculator'));
const BreakEvenCalculator = dynamic(() => import('./calculators/BreakEvenCalculator'));
const HomeLoanEMICalculator = dynamic(() => import('./calculators/HomeLoanEMICalculator'));
const LumpsumCalculator = dynamic(() => import('./calculators/LumpsumCalculator'));
const CarLoanCalculator = dynamic(() => import('./calculators/CarLoanCalculator'));
const NetWorthCalculator = dynamic(() => import('./calculators/NetWorthCalculator'));
const SalaryHikeCalculator = dynamic(() => import('./calculators/SalaryHikeCalculator'));
const VATCalculator = dynamic(() => import('./calculators/VATCalculator'));
// Batch 2: Health (2)
const PeriodOvulationCalculator = dynamic(() => import('./calculators/PeriodOvulationCalculator'));
const BloodPressureTracker = dynamic(() => import('./calculators/BloodPressureTracker'));
// Batch 2: Text (5)
const LoremIpsumGenerator = dynamic(() => import('./calculators/LoremIpsumGenerator'));
const CaseConverter = dynamic(() => import('./calculators/CaseConverter'));
const TextToSlug = dynamic(() => import('./calculators/TextToSlug'));
const TextRepeater = dynamic(() => import('./calculators/TextRepeater'));
const ReadingTimeCalculator = dynamic(() => import('./calculators/ReadingTimeCalculator'));
// Batch 2: Developer (5)
const PasswordStrengthChecker = dynamic(() => import('./calculators/PasswordStrengthChecker'));
const JSONFormatter = dynamic(() => import('./calculators/JSONFormatter'));
const Base64EncodeDecode = dynamic(() => import('./calculators/Base64EncodeDecode'));
const URLEncodeDecode = dynamic(() => import('./calculators/URLEncodeDecode'));
const QRCodeGenerator = dynamic(() => import('./calculators/QRCodeGenerator'));
// Batch 2: Other (7)
const AgeCalculator = dynamic(() => import('./calculators/AgeCalculator'));
const AverageCalculator = dynamic(() => import('./calculators/AverageCalculator'));
const ScientificCalculator = dynamic(() => import('./calculators/ScientificCalculator'));
const GradeCalculator = dynamic(() => import('./calculators/GradeCalculator'));
const DateCalculator = dynamic(() => import('./calculators/DateCalculator'));
const CountdownTimer = dynamic(() => import('./calculators/CountdownTimer'));
const RandomGenerator = dynamic(() => import('./calculators/RandomGenerator'));
// Batch 3: Finance (3)
const RetirementCalculator = dynamic(() => import('./calculators/RetirementCalculator'));
const InflationCalculator = dynamic(() => import('./calculators/InflationCalculator'));
const CurrencyConverter = dynamic(() => import('./calculators/CurrencyConverter'));
// Batch 3: Health (2)
const BMRCalculator = dynamic(() => import('./calculators/BMRCalculator'));
const SleepCalculator = dynamic(() => import('./calculators/SleepCalculator'));
// Batch 3: Developer (2)
const HashGenerator = dynamic(() => import('./calculators/HashGenerator'));
const RegexTester = dynamic(() => import('./calculators/RegexTester'));
// Batch 3: Text (2)
const TextDiff = dynamic(() => import('./calculators/TextDiff'));
const CsvToJson = dynamic(() => import('./calculators/CsvToJson'));
// Batch 3: Health (1)
const FoodCalorieDatabase = dynamic(() => import('./calculators/FoodCalorieDatabase'));
// Batch 3: Calculators (1)
const PercentageChangeCalculator = dynamic(() => import('./calculators/PercentageChangeCalculator'));
// Batch 2: Converters (3)
const TimestampConverter = dynamic(() => import('./calculators/TimestampConverter'));
const NumberToWords = dynamic(() => import('./calculators/NumberToWords'));
const RomanNumeralConverter = dynamic(() => import('./calculators/RomanNumeralConverter'));


// Batch 4: Finance (15)
const ShareMarketCalculator = dynamic(() => import('./calculators/ShareMarketCalculator'));
const SeverancePayCalculator = dynamic(() => import('./calculators/SeverancePayCalculator'));
const HousingAllowanceCalculator = dynamic(() => import('./calculators/HousingAllowanceCalculator'));
const GoldPriceCalculator = dynamic(() => import('./calculators/GoldPriceCalculator'));
const PensionFundCalculator = dynamic(() => import('./calculators/PensionFundCalculator'));
const PropertyStampDutyCalculator = dynamic(() => import('./calculators/PropertyStampDutyCalculator'));
const RentVsBuyCalculator = dynamic(() => import('./calculators/RentVsBuyCalculator'));
const WithholdingTaxCalculator = dynamic(() => import('./calculators/WithholdingTaxCalculator'));
const EmploymentPensionCalculator = dynamic(() => import('./calculators/EmploymentPensionCalculator'));
const PropertyPurchaseCostCalculator = dynamic(() => import('./calculators/PropertyPurchaseCostCalculator'));
const IncomeTaxEstimator = dynamic(() => import('./calculators/IncomeTaxEstimator'));
const SalaryBreakdownCalculator = dynamic(() => import('./calculators/SalaryBreakdownCalculator'));
const SalaryTaxCalculator = dynamic(() => import('./calculators/SalaryTaxCalculator'));
const StockBonusCalculator = dynamic(() => import('./calculators/StockBonusCalculator'));
const VehicleTaxCalculator = dynamic(() => import('./calculators/VehicleTaxCalculator'));
// Batch 5: Finance (20)
const CreditCardEMICalculator = dynamic(() => import('./calculators/CreditCardEMICalculator'));
const CryptocurrencyCalculator = dynamic(() => import('./calculators/CryptocurrencyCalculator'));
const DematChargesCalculator = dynamic(() => import('./calculators/DematChargesCalculator'));
const EducationSavingsCalculator = dynamic(() => import('./calculators/EducationSavingsCalculator'));
const FDMaturityCalculator = dynamic(() => import('./calculators/FDMaturityCalculator'));
const GSTBreakdownCalculator = dynamic(() => import('./calculators/GSTBreakdownCalculator'));
const GSTInvoiceGenerator = dynamic(() => import('./calculators/GSTInvoiceGenerator'));
const HomeLoanAffordabilityCalculator = dynamic(() => import('./calculators/HomeLoanAffordabilityCalculator'));
const HomeLoanPrepaymentCalculator = dynamic(() => import('./calculators/HomeLoanPrepaymentCalculator'));
const LandPriceEstimator = dynamic(() => import('./calculators/LandPriceEstimator'));
const LoanEligibilityCalculator = dynamic(() => import('./calculators/LoanEligibilityCalculator'));
const LoanVsLeaseCalculator = dynamic(() => import('./calculators/LoanVsLeaseCalculator'));
const MarkupMarginCalculator = dynamic(() => import('./calculators/MarkupMarginCalculator'));
const NationalPensionCalculator = dynamic(() => import('./calculators/NationalPensionCalculator'));
const SavingsCertificateCalculator = dynamic(() => import('./calculators/SavingsCertificateCalculator'));
const StepUpSIPCalculator = dynamic(() => import('./calculators/StepUpSIPCalculator'));
const TakeHomeSalaryCalculator = dynamic(() => import('./calculators/TakeHomeSalaryCalculator'));
const VehicleLoanCalculator = dynamic(() => import('./calculators/VehicleLoanCalculator'));
const BankInterestComparison = dynamic(() => import('./calculators/BankInterestComparison'));
// Batch 5: Developer (6)
const BoxShadowGenerator = dynamic(() => import('./calculators/BoxShadowGenerator'));
const ColorPicker = dynamic(() => import('./calculators/ColorPicker'));
const PasswordGenerator = dynamic(() => import('./calculators/PasswordGenerator'));
const MarkdownToHtml = dynamic(() => import('./calculators/MarkdownToHtml'));
const CitationGenerator = dynamic(() => import('./calculators/CitationGenerator'));
const EssayCounterReadabilityAnalyzer = dynamic(() => import('./calculators/EssayCounterReadabilityAnalyzer'));
const FancyTextGenerator = dynamic(() => import('./calculators/FancyTextGenerator'));
const HeadlineCaptionScorer = dynamic(() => import('./calculators/HeadlineCaptionScorer'));
const LetterGenerator = dynamic(() => import('./calculators/LetterGenerator'));
const RemoveDuplicateLines = dynamic(() => import('./calculators/RemoveDuplicateLines'));
const TextCompareTool = dynamic(() => import('./calculators/TextCompareTool'));
const TextToSpeech = dynamic(() => import('./calculators/TextToSpeech'));
// Batch 5: Converters (5)
const DateConverter = dynamic(() => import('./calculators/DateConverter'));
const FileSizeConverter = dynamic(() => import('./calculators/FileSizeConverter'));
const MorseCodeConverter = dynamic(() => import('./calculators/MorseCodeConverter'));
const TimeZoneChecker = dynamic(() => import('./calculators/TimeZoneChecker'));
const ZodiacSignChecker = dynamic(() => import('./calculators/ZodiacSignChecker'));
const AiContentDetector = dynamic(() => import('./calculators/AiContentDetector'));
const AnagramGenerator = dynamic(() => import('./calculators/AnagramGenerator'));
const AsciiArtGenerator = dynamic(() => import('./calculators/AsciiArtGenerator'));
const BarcodeGenerator = dynamic(() => import('./calculators/BarcodeGenerator'));
const BinaryHexOctalConverter = dynamic(() => import('./calculators/BinaryHexOctalConverter'));
const BinaryTranslator = dynamic(() => import('./calculators/BinaryTranslator'));
const BulletsToParagraph = dynamic(() => import('./calculators/BulletsToParagraph'));
const CertificateMaker = dynamic(() => import('./calculators/CertificateMaker'));
const ChmodCalc = dynamic(() => import('./calculators/ChmodCalc'));
const CodeBeautifier = dynamic(() => import('./calculators/CodeBeautifier'));
const ColorBlindnessSimulator = dynamic(() => import('./calculators/ColorBlindnessSimulator'));
const ColorContrastChecker = dynamic(() => import('./calculators/ColorContrastChecker'));
const ColorPaletteGenerator = dynamic(() => import('./calculators/ColorPaletteGenerator'));
const CompatibilityChecker = dynamic(() => import('./calculators/CompatibilityChecker'));
const CookingMeasurementConverter = dynamic(() => import('./calculators/CookingMeasurementConverter'));
const CronExpressionGenerator = dynamic(() => import('./calculators/CronExpressionGenerator'));
const CssBorderRadiusGenerator = dynamic(() => import('./calculators/CssBorderRadiusGenerator'));
const CssClipPathGenerator = dynamic(() => import('./calculators/CssClipPathGenerator'));
const CSSFlexboxGenerator = dynamic(() => import('./calculators/CSSFlexboxGenerator'));
const CssGlassmorphismGenerator = dynamic(() => import('./calculators/CssGlassmorphismGenerator'));
const CSSGradientTextGenerator = dynamic(() => import('./calculators/CSSGradientTextGenerator'));
const CssMinifier = dynamic(() => import('./calculators/CssMinifier'));
const CssNeumorphismGenerator = dynamic(() => import('./calculators/CssNeumorphismGenerator'));
const CssTextEffectsGenerator = dynamic(() => import('./calculators/CssTextEffectsGenerator'));
const CsvViewer = dynamic(() => import('./calculators/CsvViewer'));
const DnsLookup = dynamic(() => import('./calculators/DnsLookup'));
const EssayOutlineBuilder = dynamic(() => import('./calculators/EssayOutlineBuilder'));
const FontPairing = dynamic(() => import('./calculators/FontPairing'));
const FontToUnicodeConverter = dynamic(() => import('./calculators/FontToUnicodeConverter'));
const HashtagGenerator = dynamic(() => import('./calculators/HashtagGenerator'));
const HexRgbConverter = dynamic(() => import('./calculators/HexRgbConverter'));
const HtmlBeautifier = dynamic(() => import('./calculators/HtmlBeautifier'));
const HtmlCssJsEditor = dynamic(() => import('./calculators/HtmlCssJsEditor'));
const HtmlEntitiesConverter = dynamic(() => import('./calculators/HtmlEntitiesConverter'));
const HtmlMinifier = dynamic(() => import('./calculators/HtmlMinifier'));
const HTMLToMarkdown = dynamic(() => import('./calculators/HTMLToMarkdown'));
const HttpHeadersReference = dynamic(() => import('./calculators/HttpHeadersReference'));
const InternetSpeedTest = dynamic(() => import('./calculators/InternetSpeedTest'));
const IpSubnetCalc = dynamic(() => import('./calculators/IpSubnetCalc'));
const JavaScriptMinifier = dynamic(() => import('./calculators/JavaScriptMinifier'));
const JsonPathTester = dynamic(() => import('./calculators/JsonPathTester'));
const JsonSchemaGenerator = dynamic(() => import('./calculators/JsonSchemaGenerator'));
const JsonToCsv = dynamic(() => import('./calculators/JsonToCsv'));
const JsonToTypeScript = dynamic(() => import('./calculators/JsonToTypeScript'));
const JsonToYaml = dynamic(() => import('./calculators/JsonToYaml'));
const JsonTreeViewer = dynamic(() => import('./calculators/JsonTreeViewer'));
const LandMeasurementConverter = dynamic(() => import('./calculators/LandMeasurementConverter'));
const LinkedInPostFormatter = dynamic(() => import('./calculators/LinkedInPostFormatter'));
const MarkdownEditor = dynamic(() => import('./calculators/MarkdownEditor'));
const MetaTagGenerator = dynamic(() => import('./calculators/MetaTagGenerator'));
const MonthlyBudgetPlanner = dynamic(() => import('./calculators/MonthlyBudgetPlanner'));
const OgPreviewTester = dynamic(() => import('./calculators/OgPreviewTester'));
const PalindromeChecker = dynamic(() => import('./calculators/PalindromeChecker'));
const PlagiarismChecker = dynamic(() => import('./calculators/PlagiarismChecker'));
const PomodoroTimer = dynamic(() => import('./calculators/PomodoroTimer'));
const PrivacyPolicyGenerator = dynamic(() => import('./calculators/PrivacyPolicyGenerator'));
const ReadabilityScoreChecker = dynamic(() => import('./calculators/ReadabilityScoreChecker'));
const RecipeScaler = dynamic(() => import('./calculators/RecipeScaler'));
const ResumeBuilder = dynamic(() => import('./calculators/ResumeBuilder'));
const RoastMyWebsite = dynamic(() => import('./calculators/RoastMyWebsite'));
const RobotsTxtGenerator = dynamic(() => import('./calculators/RobotsTxtGenerator'));
const SavingsGoalCalculator = dynamic(() => import('./calculators/SavingsGoalCalculator'));
const ScientificNotationConverter = dynamic(() => import('./calculators/ScientificNotationConverter'));
const ScriptToUnicodeConverter = dynamic(() => import('./calculators/ScriptToUnicodeConverter'));
const SocialMediaBioGenerator = dynamic(() => import('./calculators/SocialMediaBioGenerator'));
const SQLFormatter = dynamic(() => import('./calculators/SQLFormatter'));
const Stopwatch = dynamic(() => import('./calculators/Stopwatch'));
const SvgEditor = dynamic(() => import('./calculators/SvgEditor'));
const SvgToPngConverter = dynamic(() => import('./calculators/SvgToPngConverter'));
const SWPCalculator = dynamic(() => import('./calculators/SWPCalculator'));
const TailwindPlayground = dynamic(() => import('./calculators/TailwindPlayground'));
const TestDataGenerator = dynamic(() => import('./calculators/TestDataGenerator'));
const TextEncryption = dynamic(() => import('./calculators/TextEncryption'));
const TextSorter = dynamic(() => import('./calculators/TextSorter'));
const TextToHandwriting = dynamic(() => import('./calculators/TextToHandwriting'));
const Totp2faGenerator = dynamic(() => import('./calculators/Totp2faGenerator'));
const XmlToJson = dynamic(() => import('./calculators/XmlToJson'));
const YamlToJson = dynamic(() => import('./calculators/YamlToJson'));
const YoutubeTitleGenerator = dynamic(() => import('./calculators/YoutubeTitleGenerator'));
const ApiTester = dynamic(() => import('./calculators/ApiTester'));
const ColorCodeConverter = dynamic(() => import('./calculators/ColorCodeConverter'));
const CssAnimationGenerator = dynamic(() => import('./calculators/CssAnimationGenerator'));
const GraphqlTester = dynamic(() => import('./calculators/GraphqlTester'));
const HtmlEntityEncoder = dynamic(() => import('./calculators/HtmlEntityEncoder'));
const HttpStatusCodeReference = dynamic(() => import('./calculators/HttpStatusCodeReference'));
const IpAddressLookup = dynamic(() => import('./calculators/IpAddressLookup'));
const JsonValidator = dynamic(() => import('./calculators/JsonValidator'));
const JwtGenerator = dynamic(() => import('./calculators/JwtGenerator'));
const PortScanner = dynamic(() => import('./calculators/PortScanner'));
const SslChecker = dynamic(() => import('./calculators/SslChecker'));
const UserAgentGenerator = dynamic(() => import('./calculators/UserAgentGenerator'));
const WebsocketTester = dynamic(() => import('./calculators/WebsocketTester'));
const WhoisLookup = dynamic(() => import('./calculators/WhoisLookup'));
const WordCloudGenerator = dynamic(() => import('./calculators/WordCloudGenerator'));

const ImageTool = dynamic(() => import('./calculators/ImageTool'));
const ChartMaker = dynamic(() => import('./calculators/ChartMaker'));
const Game2048 = dynamic(() => import('./calculators/Game2048'));
const TicTacToe = dynamic(() => import('./calculators/TicTacToe'));
const SnakeGame = dynamic(() => import('./calculators/SnakeGame'));
const Minesweeper = dynamic(() => import('./calculators/Minesweeper'));
const SlidingPuzzle = dynamic(() => import('./calculators/SlidingPuzzle'));
const PdfTool = dynamic(() => import('./calculators/PdfTool'));
const PdfMetadataRemover = dynamic(() => import('./calculators/PdfMetadataRemover'));
const JsonRepairTool = dynamic(() => import('./calculators/JsonRepairTool'));
const QuadraticSolver = dynamic(() => import('./calculators/QuadraticSolver'));
const BacCalculator = dynamic(() => import('./calculators/BacCalculator'));
const BcryptGenerator = dynamic(() => import('./calculators/BcryptGenerator'));
const MemoryMatchGame = dynamic(() => import('./calculators/MemoryMatchGame'));
const ReactionTimeTest = dynamic(() => import('./calculators/ReactionTimeTest'));
const ScatterPlotGenerator = dynamic(() => import('./calculators/ScatterPlotGenerator'));
const ImageFlipRotate = dynamic(() => import('./calculators/ImageFlipRotate'));
const PdfPageReorder = dynamic(() => import('./calculators/PdfPageReorder'));
const Crc32Calculator = dynamic(() => import('./calculators/Crc32Calculator'));
const StandardDeviationCalculator = dynamic(() => import('./calculators/StandardDeviationCalculator'));
const AspectRatioCalculator = dynamic(() => import('./calculators/AspectRatioCalculator'));
const CurlCommandBuilder = dynamic(() => import('./calculators/CurlCommandBuilder'));
const EmailExtractor = dynamic(() => import('./calculators/EmailExtractor'));

const calculatorMap: Record<string, React.ComponentType<{ lang: string; toolSlug: string; dateLabel?: string }>> = {
  'emi-calculator': EMICalculator,
  'gst-calculator': GSTCalculator,
  'sip-calculator': SIPCalculator,
  'salary-calculator': SalaryCalculator,
  'loan-comparison-calculator': LoanComparisonCalculator,
  'compound-interest-calculator': CompoundInterestCalculator,
  'fd-rd-calculator': FdRdCalculator,
  'mutual-fund-calculator': MutualFundCalculator,
  'mortgage-calculator': MortgageCalculator,
  'loan-amortization-calculator': LoanAmortizationCalculator,
  'roi-calculator': ROICalculator,
  'percentage-calculator': PercentageCalculator,
  'discount-calculator': DiscountCalculator,
  'tip-calculator': TipCalculator,
  'cagr-calculator': CAGRCalculator,
  'simple-interest-calculator': SimpleInterestCalculator,
  'income-tax-calculator': IncomeTaxCalculator,
  'break-even-calculator': BreakEvenCalculator,
  'home-loan-emi-calculator': HomeLoanEMICalculator,
  'lumpsum-calculator': LumpsumCalculator,
  'car-loan-calculator': CarLoanCalculator,
  'net-worth-calculator': NetWorthCalculator,
  'salary-hike-calculator': SalaryHikeCalculator,
  'vat-calculator': VATCalculator,
  'retirement-calculator': RetirementCalculator,
  'inflation-calculator': InflationCalculator,
  'currency-converter': CurrencyConverter,
  'share-market-calculator': ShareMarketCalculator,
  'severance-pay-calculator': SeverancePayCalculator,
  'housing-allowance-calculator': HousingAllowanceCalculator,
  'gold-price-calculator': GoldPriceCalculator,
  'pension-fund-calculator': PensionFundCalculator,
  'property-stamp-duty-calculator': PropertyStampDutyCalculator,
  'rent-vs-buy-calculator': RentVsBuyCalculator,
  'withholding-tax-calculator': WithholdingTaxCalculator,
  'employment-pension-calculator': EmploymentPensionCalculator,
  'property-purchase-cost-calculator': PropertyPurchaseCostCalculator,
  'income-tax-estimator': IncomeTaxEstimator,
  'salary-breakdown-calculator': SalaryBreakdownCalculator,
  'salary-tax-calculator': SalaryTaxCalculator,
  'stock-bonus-calculator': StockBonusCalculator,
  'vehicle-tax-calculator': VehicleTaxCalculator,
  'credit-card-emi-calculator': CreditCardEMICalculator,
  'cryptocurrency-calculator': CryptocurrencyCalculator,
  'demat-charges-calculator': DematChargesCalculator,
  'education-savings-calculator': EducationSavingsCalculator,
  'fd-maturity-calculator': FDMaturityCalculator,
  'gst-breakdown-calculator': GSTBreakdownCalculator,
  'gst-invoice-generator': GSTInvoiceGenerator,
  'home-loan-affordability-calculator': HomeLoanAffordabilityCalculator,
  'home-loan-prepayment-calculator': HomeLoanPrepaymentCalculator,
  'land-price-estimator': LandPriceEstimator,
  'loan-eligibility-calculator': LoanEligibilityCalculator,
  'loan-vs-lease-calculator': LoanVsLeaseCalculator,
  'markup-margin-calculator': MarkupMarginCalculator,
  'national-pension-calculator': NationalPensionCalculator,
  'savings-certificate-calculator': SavingsCertificateCalculator,
  'step-up-sip-calculator': StepUpSIPCalculator,
  'take-home-salary-calculator': TakeHomeSalaryCalculator,
  'vehicle-loan-calculator': VehicleLoanCalculator,
  'bank-interest-comparison': BankInterestComparison,
  'swp-calculator': SWPCalculator,
  'monthly-budget-planner': MonthlyBudgetPlanner,
  'savings-goal-calculator': SavingsGoalCalculator,
  'bmi-calculator': BMICalculator,
  'pregnancy-calculator': PregnancyCalculator,
  'period-ovulation-calculator': PeriodOvulationCalculator,
  'tdee-macro-calculator': TDEECalculator,
  'blood-pressure-tracker': BloodPressureTracker,
  'body-fat-calculator': BodyFatCalculator,
  'ideal-weight-calculator': IdealWeightCalculator,
  'water-intake-calculator': WaterIntakeCalculator,
  'heart-rate-zone-calculator': HeartRateZoneCalculator,
  'calorie-calculator': CalorieCalculator,
  'food-calorie-database': FoodCalorieDatabase,
  'bmr-calculator': BMRCalculator,
  'sleep-calculator': SleepCalculator,
  'binary-translator': BinaryTranslator,
  'chmod-calculator': ChmodCalc,
  'code-beautifier': CodeBeautifier,
  'color-blindness-simulator': ColorBlindnessSimulator,
  'color-contrast-checker': ColorContrastChecker,
  'color-palette-generator': ColorPaletteGenerator,
  'css-border-radius-generator': CssBorderRadiusGenerator,
  'css-clip-path-generator': CssClipPathGenerator,
  'css-glassmorphism-generator': CssGlassmorphismGenerator,
  'css-neumorphism-generator': CssNeumorphismGenerator,
  'css-text-effects-generator': CssTextEffectsGenerator,
  'csv-viewer': CsvViewer,
  'dns-lookup': DnsLookup,
  'font-pairing': FontPairing,
  'html-entities-converter': HtmlEntitiesConverter,
  'html-minifier': HtmlMinifier,
  'http-headers-reference': HttpHeadersReference,
  'ip-subnet-calculator': IpSubnetCalc,
  'json-path-tester': JsonPathTester,
  'json-schema-generator': JsonSchemaGenerator,
  'json-to-csv': JsonToCsv,
  'json-to-yaml': JsonToYaml,
  'json-tree-viewer': JsonTreeViewer,
  'markdown-editor': MarkdownEditor,
  'svg-editor': SvgEditor,
  'test-data-generator': TestDataGenerator,
  'totp-2fa-generator': Totp2faGenerator,
  'yaml-to-json': YamlToJson,
  'uuid-generator': UUIDGenerator,
  'jwt-decoder': JWTDecoder,
  'password-strength-checker': PasswordStrengthChecker,
  'json-formatter': JSONFormatter,
  'base64-encode-decode': Base64EncodeDecode,
  'url-encode-decode': URLEncodeDecode,
  'qr-code-generator': QRCodeGenerator,
  'hash-generator': HashGenerator,
  'regex-tester': RegexTester,
  'box-shadow-generator': BoxShadowGenerator,
  'color-picker': ColorPicker,
  'password-generator': PasswordGenerator,
  'markdown-to-html': MarkdownToHtml,
  'citation-generator': CitationGenerator,
  'css-gradient-text-generator': CSSGradientTextGenerator,
  'css-flexbox-generator': CSSFlexboxGenerator,
  'html-to-markdown': HTMLToMarkdown,
  'html-css-js-editor': HtmlCssJsEditor,
  'json-to-typescript': JsonToTypeScript,
  'hex-rgb-converter': HexRgbConverter,
  'css-minifier': CssMinifier,
  'js-minifier': JavaScriptMinifier,
  'internet-speed-test': InternetSpeedTest,
  'html-beautifier': HtmlBeautifier,
  'sql-formatter': SQLFormatter,
  'xml-to-json': XmlToJson,
  'roast-my-website': RoastMyWebsite,
  'tailwind-playground': TailwindPlayground,
  'ai-content-detector': AiContentDetector,
  'word-counter': WordCounter,
  'lorem-ipsum-generator': LoremIpsumGenerator,
  'case-converter': CaseConverter,
  'text-to-slug': TextToSlug,
  'text-repeater': TextRepeater,
  'reading-time-calculator': ReadingTimeCalculator,
  'text-diff': TextDiff,
  'csv-to-json': CsvToJson,
  'essay-counter-readability-analyzer': EssayCounterReadabilityAnalyzer,
  'fancy-text-generator': FancyTextGenerator,
  'headline-caption-scorer': HeadlineCaptionScorer,
  'letter-generator': LetterGenerator,
  'remove-duplicate-lines': RemoveDuplicateLines,
  'text-compare-tool': TextCompareTool,
  'text-to-speech': TextToSpeech,
  'social-media-bio-generator': SocialMediaBioGenerator,
  'plagiarism-checker': PlagiarismChecker,
  'essay-outline-builder': EssayOutlineBuilder,
  'script-to-unicode': ScriptToUnicodeConverter,
  'text-encryption': TextEncryption,
  'linkedin-post-formatter': LinkedInPostFormatter,
  'readability-score-checker': ReadabilityScoreChecker,
  'text-sorter': TextSorter,
  'ascii-art-generator': AsciiArtGenerator,
  'anagram-generator': AnagramGenerator,
  'palindrome-checker': PalindromeChecker,
  'bullets-to-paragraph': BulletsToParagraph,
  'unit-converter': UnitConverter,
  'temperature-converter': TemperatureConverter,
  'timestamp-converter': TimestampConverter,
  'number-to-words': NumberToWords,
  'roman-numeral-converter': RomanNumeralConverter,
  'date-converter': DateConverter,
  'file-size-converter': FileSizeConverter,
  'morse-code-converter': MorseCodeConverter,
  'timezone-checker': TimeZoneChecker,
  'zodiac-sign-checker': ZodiacSignChecker,
  'font-to-unicode': FontToUnicodeConverter,
  'svg-to-png': SvgToPngConverter,
  'binary-hex-octal-converter': BinaryHexOctalConverter,
  'certificate-maker': CertificateMaker,
  'recipe-scaler': RecipeScaler,
  'scientific-notation-converter': ScientificNotationConverter,
  'compatibility-checker': CompatibilityChecker,
  'land-measurement-converter': LandMeasurementConverter,
  'cooking-measurement-converter': CookingMeasurementConverter,
  'age-calculator': AgeCalculator,
  'average-calculator': AverageCalculator,
  'scientific-calculator': ScientificCalculator,
  'grade-calculator': GradeCalculator,
  'date-calculator': DateCalculator,
  'percentage-change-calculator': PercentageChangeCalculator,
      'countdown-timer': CountdownTimer,
  'random-generator': RandomGenerator,
  'resume-builder': ResumeBuilder,
  'stopwatch': Stopwatch,
  'pomodoro-timer': PomodoroTimer,
  'meta-tag-generator': MetaTagGenerator,
  'robots-txt-generator': RobotsTxtGenerator,
  'privacy-policy-generator': PrivacyPolicyGenerator,
  'hashtag-generator': HashtagGenerator,
  'youtube-title-generator': YoutubeTitleGenerator,
  'og-preview-tester': OgPreviewTester,
  'api-tester': ApiTester,
  'barcode-generator': BarcodeGenerator,
  'color-code-converter': ColorCodeConverter,
  'cron-expression-generator': CronExpressionGenerator,
  'css-animation-generator': CssAnimationGenerator,
  'graphql-tester': GraphqlTester,
  'html-entity-encoder': HtmlEntityEncoder,
  'http-status-code-reference': HttpStatusCodeReference,
  'ip-address-lookup': IpAddressLookup,
  'json-validator': JsonValidator,
  'jwt-generator': JwtGenerator,
  'port-scanner': PortScanner,
  'ssl-checker': SslChecker,
  'text-to-handwriting': TextToHandwriting,
  'user-agent-generator': UserAgentGenerator,
  'websocket-tester': WebsocketTester,
  'whois-lookup': WhoisLookup,
  'word-cloud-generator': WordCloudGenerator,
  'md5-hash-generator': HashGenerator,
  'sha1-hash-generator': HashGenerator,
  'sha256-hash-generator': HashGenerator,
  'sha512-hash-generator': HashGenerator,
  'file-hash-generator': HashGenerator,
  'hmac-generator': HashGenerator,
  'pie-chart-maker': ChartMaker,
  'bar-graph-generator': ChartMaker,
  'line-chart-creator': ChartMaker,
  'histogram-generator': ChartMaker,
  'bubble-chart-maker': ChartMaker,
  'area-chart-builder': ChartMaker,
  '2048-game': ImageTool,
  'tic-tac-toe': TicTacToe,
  'snake-game': SnakeGame,
  'minesweeper': ImageTool,
  'sliding-puzzle': SlidingPuzzle,
  'pdf-compressor': PdfTool,
  'pdf-split-merge': PdfTool,
  'pdf-rotator': PdfTool,
  'pdf-text-extractor': PdfTool,
  'pdf-to-image': PdfTool,
  'pdf-metadata-remover': PdfMetadataRemover,
  'json-repair': JsonRepairTool,
  'quadratic-equation-solver': QuadraticSolver,
  'blood-alcohol-content-calculator': BacCalculator,
  'bcrypt-generator': BcryptGenerator,
  'image-compressor': ImageTool,
  'image-resizer': ImageTool,
  'image-cropper': ImageTool,
  'image-converter': ImageTool,
  'image-watermark': ImageTool,
  'image-color-palette': ImageTool,
  'bmi-calculator-kids': BMICalculator,
  'bmi-calculator-women': BMICalculator,
  'bmi-calculator-men': BMICalculator,
  'age-difference-calculator': AgeCalculator,
  'dog-age-calculator': AgeCalculator,
  'cat-age-calculator': AgeCalculator,
  'lunar-age-calculator': AgeCalculator,

  'balloon-payment-calculator': EMICalculator,
  'bi-weekly-payment-calculator': EMICalculator,
  'capital-gains-tax-calculator': IncomeTaxCalculator,
  'education-loan-calculator': EMICalculator,
  'effective-interest-rate-calculator': CompoundInterestCalculator,
  'estate-tax-calculator': IncomeTaxCalculator,
  'income-tax-calculator-india': IncomeTaxCalculator,
  'loan-balance-transfer-calculator': EMICalculator,
  'loan-refinance-calculator': EMICalculator,
  'medicare-premium-calculator': RetirementCalculator,
  'simple-interest-vs-compound-interest': CompoundInterestCalculator,
  'social-security-calculator': RetirementCalculator,
  'kg-to-lbs-converter': UnitConverter,
  'cm-to-inches-converter': UnitConverter,
  'celsius-to-fahrenheit-converter': UnitConverter,
  'grams-to-cups-converter': UnitConverter,
  'liters-to-gallons-converter': UnitConverter,
  'mm-to-inches-converter': UnitConverter,
  'square-feet-to-square-meters-converter': UnitConverter,
  'ml-to-oz-converter': UnitConverter,
  'bytes-to-mb-converter': UnitConverter,
  'mph-to-kph-converter': UnitConverter,
  'memory-match-game': MemoryMatchGame,
  'reaction-time-test': ReactionTimeTest,
  'scatter-plot-generator': ScatterPlotGenerator,
  'image-flip-rotate': ImageFlipRotate,
  'pdf-page-reorder': PdfPageReorder,
  'crc32-calculator': Crc32Calculator,
  'standard-deviation-calculator': StandardDeviationCalculator,
  'aspect-ratio-calculator': AspectRatioCalculator,
  'curl-command-builder': CurlCommandBuilder,
  'email-extractor': EmailExtractor,
};
interface Props {
  lang: string;
  category: string;
  toolSlug: string;
  dateLabel?: string;
}

export default function CalculatorRegistry({ lang, category, toolSlug, dateLabel }: Props) {
  const Calculator = calculatorMap[toolSlug];
  const used = useRef(false);

  const markToolUsed = () => {
    if (used.current) return;
    used.current = true;
    trackEvent('tool_used', {
      tool_slug: toolSlug,
      tool_category: category,
      language: lang,
    });
  };

  if (!Calculator) {
    return (
      <div style={{
        background: 'var(--color-card-bg)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--spacing-xl)',
        textAlign: 'center',
        color: 'var(--color-text-muted)',
      }}>
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ marginBottom: 'var(--spacing-md)', opacity: 0.5 }}>
          <rect x="4" y="2" width="16" height="20" rx="2" /><path d="M8 6h8M8 10h8M8 14h4M8 18h6" />
        </svg>
        <p>{_(lang, 'Calculator Coming Soon')}</p>
        <p style={{ fontSize: '0.875rem', marginTop: 'var(--spacing-xs)' }}>
          {_(lang, "We're working on this tool. Stay tuned!")}
        </p>
      </div>
    );
  }

  return (
    <div
      style={{ display: 'contents' }}
      onInput={markToolUsed}
      onChange={markToolUsed}
      onClick={markToolUsed}
      onKeyDown={markToolUsed}
    >
      <Calculator lang={lang} toolSlug={toolSlug} dateLabel={dateLabel} />
    </div>
  );
}
