/**
 * Global Stylesheet
 * Centralized styles for the entire application
 */

import { StyleSheet } from 'react-native';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants';

export const globalStyles = StyleSheet.create({
  // ==================== Layout ====================
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.md,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  row: {
    flexDirection: 'row',
  },
  spaceBetween: {
    justifyContent: 'space-between',
  },
  alignCenter: {
    alignItems: 'center',
  },
  flex1: {
    flex: 1,
  },

  // ==================== Text Styles ====================
  title: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  titleLarge: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  label: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  labelMedium: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  text: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
  },
  textSmall: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  textXSmall: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  textBold: {
    fontWeight: 'bold',
  },
  textSemiBold: {
    fontWeight: '600',
  },
  textCenter: {
    textAlign: 'center',
  },

  // ==================== Amount Styles ====================
  amount: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
  },
  amountLarge: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
  },
  incomeAmount: {
    color: COLORS.income,
  },
  expenseAmount: {
    color: COLORS.expense,
  },

  // ==================== Card Styles ====================
  card: {
    marginBottom: SPACING.md,
  },
  cardPadding: {
    padding: SPACING.lg,
  },
  balanceCard: {
    backgroundColor: COLORS.primary + '10',
    borderWidth: 2,
    borderColor: COLORS.primary,
  },

  // ==================== Button Styles ====================
  button: {
    width: '100%',
  },
  buttonMargin: {
    marginBottom: SPACING.md,
  },
  buttonMarginTop: {
    marginTop: SPACING.md,
  },
  actionButton: {
    flex: 1,
  },

  // ==================== Form Styles ====================
  typeSelector: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  typeButton: {
    flex: 1,
  },

  // ==================== List Styles ====================
  listContent: {
    padding: SPACING.md,
  },
  transactionCard: {
    marginBottom: SPACING.md,
    borderRadius: 20,
    padding: SPACING.lg,
    backgroundColor: COLORS.surface,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    overflow: 'hidden',
  },
  transactionCardIncome: {
    borderLeftWidth: 5,
    borderLeftColor: COLORS.income,
    backgroundColor: '#F1F8F4',
  },
  transactionCardExpense: {
    borderLeftWidth: 5,
    borderLeftColor: COLORS.expense,
    backgroundColor: '#FFF5F5',
  },
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  transactionLeftSection: {
    flexDirection: 'row',
    flex: 1,
    alignItems: 'flex-start',
  },
  transactionIconContainer: {
    width: 56,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  transactionInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  transactionDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.xs,
    gap: SPACING.xs,
  },
  transactionAmountContainer: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingLeft: SPACING.md,
  },
  transactionActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border + '40',
  },
  transactionActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: 8,
    flex: 1,
    gap: SPACING.xs,
  },
  editActionButton: {
    backgroundColor: COLORS.primary + '15',
    borderWidth: 1,
    borderColor: COLORS.primary + '30',
  },
  deleteActionButton: {
    backgroundColor: '#F4433615',
    borderWidth: 1,
    borderColor: '#F4433630',
  },
  transactionActionText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.primary,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border + '40',
  },
  detailLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    flex: 1,
  },
  detailLabel: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  detailValue: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    fontWeight: '400',
    flex: 1,
    textAlign: 'right',
  },
  typeBadge: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: 12,
  },
  typeBadgeText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
  },
  transactionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  actions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  actionsContainer: {
    marginTop: SPACING.lg,
    gap: SPACING.md,
  },

  // ==================== Category/Transaction Styles ====================
  category: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  note: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  date: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  transactionDate: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  transactionCategory: {
    fontSize: FONT_SIZES.md,
    fontWeight: '500',
    color: COLORS.text,
  },
  transactionAmount: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    marginLeft: SPACING.md,
  },

  // ==================== Error/Empty States ====================
  errorText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.error,
  },
  errorTextSmall: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.error,
    marginTop: SPACING.xs,
  },
  emptyText: {
    fontSize: FONT_SIZES.lg,
    color: COLORS.textSecondary,
    marginBottom: SPACING.lg,
  },
  emptyStateContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  emptyStateIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.border + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  emptyStateTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  emptyStateSubtitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.xl,
    paddingHorizontal: SPACING.lg,
    lineHeight: 22,
  },
  emptyTextMedium: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    padding: SPACING.lg,
  },

  // ==================== Stats/Chart Styles ====================
  statsCard: {
    marginBottom: SPACING.md,
  },
  chartCard: {
    marginBottom: SPACING.md,
  },
  chartTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  chart: {
    marginVertical: SPACING.sm,
    borderRadius: 16,
  },
  summaryStatsCard: {
    marginBottom: SPACING.md,
    padding: SPACING.md,
  },
  summaryStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  summaryStatItem: {
    alignItems: 'center',
  },
  summaryStatLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  summaryStatValue: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
  },
  summaryContainer: {
    gap: SPACING.md,
  },
  summaryCard: {
    padding: SPACING.xl,
    alignItems: 'center',
  },
  summaryTitle: {
    fontSize: FONT_SIZES.lg,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  summaryAmount: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.expense,
    marginBottom: SPACING.sm,
  },
  summarySubtext: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },

  // ==================== Filter/View Selector Styles ====================
  viewSelector: {
    flexDirection: 'row',
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  viewButton: {
    flex: 1,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: 8,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  viewButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  viewButtonText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    fontWeight: '500',
  },
  viewButtonTextActive: {
    color: '#FFFFFF',
  },
  filterContainer: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  filterButton: {
    flex: 1,
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    borderRadius: 6,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text,
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  chartsContainer: {
    gap: SPACING.md,
  },

  // ==================== FAB (Floating Action Button) ====================
  fab: {
    position: 'absolute',
    right: SPACING.lg,
    bottom: SPACING.lg,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    shadowRadius: 4,
  },

  // ==================== User/Settings Styles ====================
  userSection: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: 8,
    marginBottom: SPACING.xl,
    alignItems: 'center',
  },
  userName: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  userEmail: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  section: {
    marginBottom: SPACING.xl,
  },

  // ==================== Login Screen Styles ====================
  logoContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  appName: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    marginBottom: SPACING.md,
    color: COLORS.primary,
    textTransform: 'capitalize',
  },
  slogan: {
    fontSize: FONT_SIZES.md,
    color: COLORS.primary,
    marginBottom: SPACING.xl * 2,
    textAlign: 'center',
  },
  googleButton: {
    width: 230,
    height: 48,
  },

  // ==================== Transaction Count ====================
  transactionCount: {
    textAlign: 'center',
    marginTop: SPACING.lg,
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },

  // ==================== Add Button ====================
  addButton: {
    minWidth: 200,
  },
});

