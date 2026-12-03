import secrets
import uuid
from decimal import Decimal

from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.utils.text import slugify


def public_identifier():
    return secrets.token_urlsafe(18)


def kitchen_access_token():
    return secrets.token_urlsafe(24)


class VenueProfile(models.Model):
    VENUE_TYPES = [('hotel', 'Hotel'), ('restaurant', 'Restaurant'), ('cafe', 'Café'), ('bar', 'Bar'), ('other', 'Other venue')]
    organization = models.OneToOneField('vcards.College', on_delete=models.CASCADE, related_name='venue_profile')
    venue_type = models.CharField(max_length=20, choices=VENUE_TYPES, default='restaurant')
    public_identifier = models.CharField(max_length=64, unique=True, default=public_identifier, editable=False)
    kitchen_access_token = models.CharField(max_length=64, unique=True, default=kitchen_access_token, editable=False)
    logo = models.ImageField(upload_to='venue_logos/', blank=True, null=True)
    cover_image = models.ImageField(upload_to='venue_covers/', blank=True, null=True)
    description = models.TextField(blank=True)
    primary_color = models.CharField(max_length=20, default='#173f35')
    secondary_color = models.CharField(max_length=20, default='#bd6848')
    whatsapp = models.CharField(max_length=32, blank=True)
    google_review_url = models.URLField(blank=True, max_length=1000)
    reservation_url = models.URLField(blank=True, max_length=1000)
    opening_hours = models.TextField(blank=True)
    opening_schedule = models.JSONField(default=dict, blank=True)
    timezone = models.CharField(max_length=64, default='Asia/Kathmandu')
    whatsapp_same_as_phone = models.BooleanField(default=False)
    feedback_enabled = models.BooleanField(default=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f'{self.organization.name} venue'


class LoyaltyCustomer(models.Model):
    """A customer identity shared across hospitality venues by normalized phone."""
    full_name = models.CharField(max_length=120, blank=True)
    phone_e164 = models.CharField(max_length=20, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.phone_e164


class VenueRewardsProgram(models.Model):
    """Owner-controlled spend rewards configuration for one hospitality venue."""
    venue = models.OneToOneField(VenueProfile, on_delete=models.CASCADE, related_name='rewards_program')
    is_active = models.BooleanField(default=False)
    program_type = models.CharField(max_length=12, choices=[('rewards', 'Spend rewards'), ('points', 'Points'), ('stamps', 'Stamps')], default='rewards')
    reward_rate_percent = models.DecimalField(max_digits=5, decimal_places=2, default=Decimal('5.00'), validators=[MinValueValidator(Decimal('0.01')), MaxValueValidator(Decimal('100.00'))])
    minimum_order_amount = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'), validators=[MinValueValidator(Decimal('0.00'))])
    max_redemption_percent = models.DecimalField(max_digits=5, decimal_places=2, default=Decimal('20.00'), validators=[MinValueValidator(Decimal('0.00')), MaxValueValidator(Decimal('100.00'))])
    reward_label = models.CharField(max_length=80, default='Rewards balance')
    points_per_currency = models.DecimalField(max_digits=8, decimal_places=2, default=Decimal('1.00'), validators=[MinValueValidator(Decimal('0.01'))])
    points_to_reward = models.PositiveIntegerField(default=100, validators=[MinValueValidator(1), MaxValueValidator(100000)])
    stamp_goal = models.PositiveSmallIntegerField(default=5, validators=[MinValueValidator(1), MaxValueValidator(50)])
    stamp_reward_label = models.CharField(max_length=80, default='Free reward')
    expiry_days = models.PositiveIntegerField(blank=True, null=True, default=180, validators=[MinValueValidator(1), MaxValueValidator(3650)])
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f'{self.venue.organization.name} rewards'


class VenueLoyaltyMembership(models.Model):
    venue = models.ForeignKey(VenueProfile, on_delete=models.CASCADE, related_name='loyalty_memberships')
    customer = models.ForeignKey(LoyaltyCustomer, on_delete=models.CASCADE, related_name='loyalty_memberships')
    public_identifier = models.CharField(max_length=64, unique=True, default=public_identifier, editable=False)
    stamp_count = models.PositiveSmallIntegerField(default=0)
    stamp_goal = models.PositiveSmallIntegerField(default=5, validators=[MinValueValidator(1), MaxValueValidator(50)])
    reward_balance = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'), validators=[MinValueValidator(Decimal('0.00'))])
    lifetime_rewards_earned = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'), validators=[MinValueValidator(Decimal('0.00'))])
    lifetime_rewards_redeemed = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'), validators=[MinValueValidator(Decimal('0.00'))])
    last_activity_at = models.DateTimeField(blank=True, null=True)
    rewards_redeemed = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['venue', 'customer'], name='venue_loyalty_membership_unique'),
        ]
        indexes = [
            models.Index(fields=['venue', 'is_active', 'created_at'], name='hospitality_venue_i_a6b624_idx'),
        ]

    def __str__(self):
        return f'{self.venue.organization.name} · {self.customer.phone_e164}'


class VenueRewardsTransaction(models.Model):
    EARN = 'earn'
    REDEEM = 'redeem'
    EXPIRE = 'expire'
    REVERSE = 'reverse'
    TRANSACTION_TYPES = [(EARN, 'Reward earned'), (REDEEM, 'Reward redeemed'), (EXPIRE, 'Rewards expired'), (REVERSE, 'Reward reversed')]
    venue = models.ForeignKey(VenueProfile, on_delete=models.CASCADE, related_name='rewards_transactions')
    membership = models.ForeignKey(VenueLoyaltyMembership, on_delete=models.CASCADE, related_name='rewards_transactions')
    transaction_type = models.CharField(max_length=12, choices=TRANSACTION_TYPES)
    reward_amount = models.DecimalField(max_digits=12, decimal_places=2)
    balance_after = models.DecimalField(max_digits=12, decimal_places=2)
    order_amount = models.DecimalField(max_digits=12, decimal_places=2, blank=True, null=True)
    receipt_reference = models.CharField(max_length=120, blank=True)
    # A browser-generated key makes retries safe when a phone briefly loses its
    # connection after the server has already recorded the transaction.
    idempotency_key = models.CharField(max_length=64, blank=True)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, blank=True, null=True, related_name='venue_rewards_transactions')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [models.Index(fields=['venue', 'created_at'], name='hospitality_venue_r_b1ca9f_idx'), models.Index(fields=['membership', 'created_at'], name='hospitality_venue_l_b3fe5a_idx')]
        constraints = [
            models.UniqueConstraint(
                fields=['venue', 'idempotency_key'],
                condition=~models.Q(idempotency_key=''),
                name='venue_rewards_idempotency_unique',
            ),
        ]


class VenueOperationalActivity(models.Model):
    """Business-change audit trail; customer engagement remains in analytics."""
    venue = models.ForeignKey(VenueProfile, on_delete=models.CASCADE, related_name='operational_activity')
    event_type = models.CharField(max_length=48)
    summary = models.CharField(max_length=240)
    details = models.JSONField(default=dict, blank=True)
    actor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, blank=True, null=True, related_name='venue_operational_activity')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [models.Index(fields=['venue', 'created_at'], name='hospitality_venue_o_a8b19f_idx')]


class VenueMenuCategory(models.Model):
    venue = models.ForeignKey(VenueProfile, on_delete=models.CASCADE, related_name='menu_categories')
    name = models.CharField(max_length=120)
    slug = models.SlugField(max_length=120)
    display_order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=['venue', 'slug'], name='venue_menu_category_slug_unique')]
        ordering = ['display_order', 'name']

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)


class VenueMenuItem(models.Model):
    venue = models.ForeignKey(VenueProfile, on_delete=models.CASCADE, related_name='menu_items')
    category = models.ForeignKey(VenueMenuCategory, on_delete=models.PROTECT, related_name='items')
    public_identifier = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    name = models.CharField(max_length=160)
    description = models.TextField(blank=True)
    image = models.ImageField(upload_to='venue_menu/', blank=True, null=True)
    price = models.DecimalField(max_digits=12, decimal_places=2, validators=[MinValueValidator(Decimal('0'))])
    original_price = models.DecimalField(max_digits=12, decimal_places=2, blank=True, null=True, validators=[MinValueValidator(Decimal('0'))])
    offer_label = models.CharField(max_length=120, blank=True)
    dietary_info = models.CharField(max_length=255, blank=True)
    add_ons = models.JSONField(default=list, blank=True)
    spice_levels = models.JSONField(default=list, blank=True)
    is_vegetarian = models.BooleanField(default=False)
    is_available = models.BooleanField(default=True)
    is_published = models.BooleanField(default=True)
    is_today_special = models.BooleanField(default=False)
    is_offer = models.BooleanField(default=False)
    special_starts_at = models.DateTimeField(blank=True, null=True)
    special_ends_at = models.DateTimeField(blank=True, null=True)
    offer_starts_at = models.DateTimeField(blank=True, null=True)
    offer_ends_at = models.DateTimeField(blank=True, null=True)
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['display_order', 'name']
        indexes = [models.Index(fields=['venue', 'is_available', 'display_order'])]

    def clean(self):
        from django.core.exceptions import ValidationError
        if self.category_id and self.category.venue_id != self.venue_id:
            raise ValidationError({'category': 'Category must belong to the same venue.'})
        if self.price is not None and self.price <= 0:
            raise ValidationError({'price': 'Price must be greater than zero.'})
        if self.is_offer:
            if self.original_price is not None and self.original_price <= self.price:
                raise ValidationError({'original_price': 'Original price must be greater than the current price.'})
            if self.original_price is None and not self.offer_label.strip():
                raise ValidationError({'offer_label': 'Add an offer label or an original price.'})
        if self.special_starts_at and self.special_ends_at and self.special_starts_at >= self.special_ends_at:
            raise ValidationError({'special_ends_at': 'Special end time must be after its start time.'})
        if self.offer_starts_at and self.offer_ends_at and self.offer_starts_at >= self.offer_ends_at:
            raise ValidationError({'offer_ends_at': 'Offer end time must be after its start time.'})


class VenueMenuItemVariant(models.Model):
    item = models.ForeignKey(VenueMenuItem, on_delete=models.CASCADE, related_name='price_variants')
    label = models.CharField(max_length=80)
    price = models.DecimalField(max_digits=12, decimal_places=2, validators=[MinValueValidator(Decimal('0.01'))])
    display_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['display_order', 'id']


class VenueInventoryItem(models.Model):
    """A stock-controlled ingredient or supply owned by one venue."""
    UNIT_CHOICES = [
        ('piece', 'Pieces'), ('g', 'Grams'), ('kg', 'Kilograms'), ('ml', 'Millilitres'),
        ('l', 'Litres'), ('pack', 'Packs'), ('portion', 'Portions'),
    ]
    venue = models.ForeignKey(VenueProfile, on_delete=models.CASCADE, related_name='inventory_items')
    name = models.CharField(max_length=160)
    unit = models.CharField(max_length=12, choices=UNIT_CHOICES, default='piece')
    quantity_on_hand = models.DecimalField(max_digits=12, decimal_places=3, default=Decimal('0.000'))
    reorder_level = models.DecimalField(max_digits=12, decimal_places=3, default=Decimal('0.000'))
    unit_cost = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'))
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name', 'id']
        constraints = [models.UniqueConstraint(fields=['venue', 'name'], name='venue_inventory_item_name_unique')]
        indexes = [models.Index(fields=['venue', 'is_active', 'name'])]

    def __str__(self):
        return f'{self.venue.organization.name} · {self.name}'


class VenueMenuItemIngredient(models.Model):
    """Recipe quantity consumed by one sale of a menu item."""
    menu_item = models.ForeignKey(VenueMenuItem, on_delete=models.CASCADE, related_name='inventory_ingredients')
    inventory_item = models.ForeignKey(VenueInventoryItem, on_delete=models.PROTECT, related_name='menu_recipes')
    quantity = models.DecimalField(max_digits=12, decimal_places=3, validators=[MinValueValidator(Decimal('0.001'))])

    class Meta:
        constraints = [models.UniqueConstraint(fields=['menu_item', 'inventory_item'], name='venue_menu_recipe_unique')]


class VenueInventoryMovement(models.Model):
    MOVEMENT_CHOICES = [
        ('received', 'Stock received'), ('adjustment', 'Stock adjustment'), ('waste', 'Waste / spoilage'),
        ('sale', 'Menu sale'), ('count', 'Stock count'),
    ]
    inventory_item = models.ForeignKey(VenueInventoryItem, on_delete=models.CASCADE, related_name='movements')
    quantity_change = models.DecimalField(max_digits=12, decimal_places=3)
    quantity_after = models.DecimalField(max_digits=12, decimal_places=3)
    movement_type = models.CharField(max_length=16, choices=MOVEMENT_CHOICES)
    note = models.CharField(max_length=280, blank=True)
    actor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, blank=True, null=True, related_name='inventory_movements')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at', '-id']
        indexes = [models.Index(fields=['inventory_item', 'created_at'])]


class VenueLink(models.Model):
    venue = models.ForeignKey(VenueProfile, on_delete=models.CASCADE, related_name='links')
    link_type = models.CharField(max_length=40)
    label = models.CharField(max_length=120)
    value = models.CharField(max_length=1000)
    icon = models.TextField(blank=True, default='')
    display_order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        indexes = [models.Index(fields=['venue', 'is_active', 'display_order'])]


class VenueStaffProfile(models.Model):
    venue = models.ForeignKey(VenueProfile, on_delete=models.CASCADE, related_name='staff_profiles')
    # A dashboard account represents the same person as this employee record.
    # It is optional because employees may not need system access.
    dashboard_user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, related_name='venue_employee_records', blank=True, null=True)
    # Profile-editor access is never a workspace membership or dashboard access.
    editor_user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, related_name='venue_staff_editor_profile', blank=True, null=True)
    public_identifier = models.CharField(max_length=64, unique=True, default=public_identifier, editable=False)
    name = models.CharField(max_length=160)
    position = models.CharField(max_length=120, blank=True)
    phone = models.CharField(max_length=40, blank=True)
    address = models.TextField(blank=True)
    joining_date = models.DateField(blank=True, null=True)
    shift = models.CharField(max_length=120, blank=True)
    identity_type = models.CharField(max_length=20, blank=True, choices=[
        ('citizenship', 'Citizenship'), ('nid', 'National ID'), ('passport', 'Passport'),
    ])
    identity_number = models.CharField(max_length=120, blank=True)
    photo = models.ImageField(upload_to='venue_staff/', blank=True, null=True)
    bio = models.TextField(blank=True, max_length=1000)
    is_active = models.BooleanField(default=False)
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['display_order', 'name', 'id']
        indexes = [models.Index(fields=['venue', 'is_active', 'display_order'])]
        constraints = [
            models.UniqueConstraint(fields=['venue', 'dashboard_user'], condition=models.Q(dashboard_user__isnull=False), name='venue_employee_dashboard_user_unique'),
        ]


class VenueStaffLink(models.Model):
    LINK_TYPES = [
        ('phone', 'Work phone'), ('email', 'Work email'), ('whatsapp', 'WhatsApp'),
        ('website', 'Website'), ('linkedin', 'LinkedIn'), ('instagram', 'Instagram'),
    ]
    staff = models.ForeignKey(VenueStaffProfile, on_delete=models.CASCADE, related_name='links')
    link_type = models.CharField(max_length=20, choices=LINK_TYPES)
    label = models.CharField(max_length=80)
    value = models.CharField(max_length=500)
    display_order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ['display_order', 'id']


class VenueTouchpoint(models.Model):
    DESTINATIONS = [('profile', 'Business profile'), ('menu', 'Menu'), ('feedback', 'Feedback'), ('ordering', 'Table ordering')]
    venue = models.ForeignKey(VenueProfile, on_delete=models.CASCADE, related_name='touchpoints')
    public_identifier = models.CharField(max_length=64, unique=True, default=public_identifier, editable=False)
    name = models.CharField(max_length=120)
    destination = models.CharField(max_length=20, choices=DESTINATIONS, default='profile')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name', 'id']
        constraints = [models.UniqueConstraint(fields=['venue', 'name'], name='venue_touchpoint_name_unique')]


class VenueTableSession(models.Model):
    STATUS_CHOICES = [('open', 'Open'), ('closed', 'Closed'), ('cancelled', 'Cancelled'), ('expired', 'Expired')]
    venue = models.ForeignKey(VenueProfile, on_delete=models.CASCADE, related_name='table_sessions')
    table = models.ForeignKey(VenueTouchpoint, on_delete=models.SET_NULL, blank=True, null=True, related_name='table_sessions')
    public_identifier = models.CharField(max_length=64, unique=True, default=public_identifier, editable=False)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='open')
    opened_at = models.DateTimeField(auto_now_add=True)
    closed_at = models.DateTimeField(blank=True, null=True)
    expires_at = models.DateTimeField()
    access_code = models.CharField(max_length=6, blank=True)
    access_attempts = models.PositiveSmallIntegerField(default=0)
    access_locked_until = models.DateTimeField(blank=True, null=True)

    class Meta:
        ordering = ['-opened_at', '-id']
        constraints = [
            models.UniqueConstraint(
                fields=['venue', 'table'], condition=models.Q(status='open'),
                name='venue_open_table_session_unique',
            ),
        ]


class VenueBill(models.Model):
    STATUS_CHOICES = [
        ('open', 'Open'), ('paid', 'Paid'), ('complimentary', 'Complimentary'),
        ('voided', 'Voided'), ('refunded', 'Refunded'),
    ]
    venue = models.ForeignKey(VenueProfile, on_delete=models.CASCADE, related_name='bills')
    table_session = models.OneToOneField(VenueTableSession, on_delete=models.CASCADE, related_name='bill')
    public_identifier = models.CharField(max_length=64, unique=True, default=public_identifier, editable=False)
    sequence = models.PositiveIntegerField(editable=False)
    bill_number = models.CharField(max_length=48, editable=False)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='open')
    customer_name = models.CharField(max_length=120, blank=True)
    customer_phone = models.CharField(max_length=40, blank=True)
    subtotal = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'))
    tax_amount = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'))
    service_charge_amount = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'))
    discount_amount = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'))
    final_total = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'))
    opened_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, blank=True, null=True, related_name='opened_venue_bills')
    paid_at = models.DateTimeField(blank=True, null=True)
    locked_at = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at', '-id']
        constraints = [
            models.UniqueConstraint(fields=['venue', 'sequence'], name='venue_bill_sequence_unique'),
            models.UniqueConstraint(fields=['venue', 'bill_number'], name='venue_bill_number_unique'),
        ]


class VenueBillPayment(models.Model):
    METHOD_CHOICES = [('cash', 'Cash'), ('online', 'Online'), ('complimentary', 'Complimentary')]
    STATUS_CHOICES = [('completed', 'Completed'), ('voided', 'Voided'), ('refunded', 'Refunded')]
    bill = models.ForeignKey(VenueBill, on_delete=models.CASCADE, related_name='payments')
    method = models.CharField(max_length=20, choices=METHOD_CHOICES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='completed')
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    reference = models.CharField(max_length=120, blank=True)
    received_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, blank=True, null=True, related_name='received_venue_bill_payments')
    paid_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['paid_at', 'id']


class VenueBillAdjustment(models.Model):
    KIND_CHOICES = [
        ('tax', 'Tax'), ('service_charge', 'Service charge'), ('discount', 'Discount'),
        ('void', 'Void'), ('refund', 'Refund'),
    ]
    bill = models.ForeignKey(VenueBill, on_delete=models.CASCADE, related_name='adjustments')
    kind = models.CharField(max_length=24, choices=KIND_CHOICES)
    previous_amount = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'))
    amount = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'))
    reason = models.CharField(max_length=300, blank=True)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, blank=True, null=True, related_name='venue_bill_adjustments')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at', 'id']


class VenueReceipt(models.Model):
    bill = models.OneToOneField(VenueBill, on_delete=models.CASCADE, related_name='receipt')
    receipt_number = models.CharField(max_length=52, unique=True, editable=False)
    snapshot = models.JSONField(default=dict)
    issued_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, blank=True, null=True, related_name='issued_venue_receipts')
    issued_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=['bill'], name='venue_bill_receipt_unique')]


class VenueOrder(models.Model):
    STATUS_CHOICES = [('new', 'Pending verification'), ('accepted', 'Verified'), ('preparing', 'Preparing'), ('ready', 'Ready'), ('completed', 'Served'), ('cancelled', 'Rejected'), ('expired', 'Expired')]
    PAYMENT_STATUS_CHOICES = [('unpaid', 'Unpaid'), ('paid_cash', 'Paid cash'), ('paid_online', 'Paid online'), ('complimentary', 'Complimentary')]
    venue = models.ForeignKey(VenueProfile, on_delete=models.CASCADE, related_name='orders')
    table = models.ForeignKey(VenueTouchpoint, on_delete=models.SET_NULL, blank=True, null=True, related_name='orders')
    table_session = models.ForeignKey(VenueTableSession, on_delete=models.SET_NULL, blank=True, null=True, related_name='orders')
    bill = models.ForeignKey(VenueBill, on_delete=models.SET_NULL, blank=True, null=True, related_name='orders')
    public_identifier = models.CharField(max_length=64, unique=True, default=public_identifier, editable=False)
    order_number = models.PositiveIntegerField()
    customer_name = models.CharField(max_length=120, blank=True)
    customer_phone = models.CharField(max_length=40, blank=True)
    note = models.TextField(blank=True, max_length=1000)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='new')
    verification_code = models.CharField(max_length=6, blank=True)
    verification_expires_at = models.DateTimeField(blank=True, null=True)
    verified_at = models.DateTimeField(blank=True, null=True)
    verified_by = models.CharField(max_length=120, blank=True)
    cancellation_reason = models.CharField(max_length=300, blank=True)
    table_session_expires_at = models.DateTimeField(blank=True, null=True)
    total = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'))
    tax_amount = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'))
    service_charge_amount = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'))
    discount_amount = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'))
    final_total = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'))
    payment_status = models.CharField(max_length=20, choices=PAYMENT_STATUS_CHOICES, default='unpaid')
    paid_at = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at', '-id']
        constraints = [models.UniqueConstraint(fields=['venue', 'order_number'], name='venue_order_number_unique')]


class VenueOrderItem(models.Model):
    order = models.ForeignKey(VenueOrder, on_delete=models.CASCADE, related_name='items')
    menu_item = models.ForeignKey(VenueMenuItem, on_delete=models.SET_NULL, blank=True, null=True, related_name='order_items')
    name = models.CharField(max_length=160)
    unit_price = models.DecimalField(max_digits=12, decimal_places=2)
    quantity = models.PositiveSmallIntegerField(default=1, validators=[MinValueValidator(1), MaxValueValidator(50)])
    note = models.CharField(max_length=300, blank=True)
    selected_variant = models.CharField(max_length=80, blank=True)
    add_ons = models.JSONField(default=list, blank=True)
    spice_level = models.CharField(max_length=80, blank=True)


class VenueWaiterCall(models.Model):
    STATUS_CHOICES = [('pending', 'Pending'), ('acknowledged', 'Acknowledged')]
    venue = models.ForeignKey(VenueProfile, on_delete=models.CASCADE, related_name='waiter_calls')
    table = models.ForeignKey(VenueTouchpoint, on_delete=models.CASCADE, related_name='waiter_calls')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    note = models.CharField(max_length=300, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    acknowledged_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        ordering = ['-created_at', '-id']
        indexes = [models.Index(fields=['venue', 'status', 'created_at'])]


class VenueCardAssignment(models.Model):
    venue = models.ForeignKey(VenueProfile, on_delete=models.CASCADE, related_name='card_assignments')
    physical_card = models.OneToOneField('vcards.CardBatchCard', on_delete=models.PROTECT, related_name='venue_assignment')
    staff = models.OneToOneField(VenueStaffProfile, on_delete=models.CASCADE, related_name='card_assignment', blank=True, null=True)
    touchpoint = models.OneToOneField(VenueTouchpoint, on_delete=models.CASCADE, related_name='card_assignment', blank=True, null=True)
    public_identifier = models.CharField(max_length=64, unique=True, default=public_identifier, editable=False)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=(models.Q(staff__isnull=False, touchpoint__isnull=True) | models.Q(staff__isnull=True, touchpoint__isnull=False)),
                name='venue_card_assignment_exactly_one_target',
            ),
        ]

    def clean(self):
        from django.core.exceptions import ValidationError
        if bool(self.staff_id) == bool(self.touchpoint_id):
            raise ValidationError('Choose exactly one staff profile or touchpoint.')
        target = self.staff if self.staff_id else self.touchpoint
        if target and target.venue_id != self.venue_id:
            raise ValidationError('Card target must belong to the same organization.')
        card = self.physical_card
        if card.organization_id != self.venue.organization_id:
            raise ValidationError('Physical card must be allocated to this organization.')
        if card.student_profile_id or card.professional_profile_id:
            raise ValidationError('Physical card is already assigned to another profile.')


class VenueFeedback(models.Model):
    STATUS_CHOICES = [('new', 'New'), ('in_progress', 'In progress'), ('resolved', 'Resolved')]
    venue = models.ForeignKey(VenueProfile, on_delete=models.CASCADE, related_name='feedback')
    rating = models.PositiveSmallIntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)])
    comment = models.TextField(blank=True, max_length=2000)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='new')
    touchpoint_source = models.CharField(max_length=80, blank=True)
    contact_name = models.CharField(max_length=120, blank=True)
    contact_email = models.EmailField(blank=True)
    contact_phone = models.CharField(max_length=40, blank=True)
    internal_note = models.TextField(blank=True, max_length=5000)
    rate_limit_hash = models.CharField(max_length=64, blank=True, editable=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)


class VenueAnalyticsEvent(models.Model):
    EVENT_TYPES = [
        ('profile_view', 'Profile view'),
        ('menu_open', 'Menu opened'),
        ('menu_item_click', 'Menu-item detail viewed'),
        ('rating_click', 'Rating clicked'),
        ('google_review_click', 'Google review button clicked'),
        ('feedback_submit', 'Feedback submitted'),
        ('social_click', 'Public link clicked'),
        ('loyalty_join', 'Loyalty card joined or reopened'),
    ]

    venue = models.ForeignKey(VenueProfile, on_delete=models.CASCADE, related_name='analytics_events')
    event_type = models.CharField(max_length=32, choices=EVENT_TYPES)
    target = models.CharField(max_length=160, blank=True)
    # Privacy-preserving, server-side fingerprint used only for an estimated
    # unique visitor count. It is never returned to the browser.
    visitor_hash = models.CharField(max_length=64, blank=True, editable=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['venue', 'event_type', 'created_at']),
            models.Index(fields=['venue', 'created_at']),
        ]
