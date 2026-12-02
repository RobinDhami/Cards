from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [('vcards', '0065_alter_organizationteammember_role')]

    operations = [
        migrations.AddField(
            model_name='organizationteammember',
            name='extra_capabilities',
            field=models.JSONField(blank=True, default=list),
        ),
    ]
