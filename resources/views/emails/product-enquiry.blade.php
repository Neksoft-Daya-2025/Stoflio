New product enquiry #{{ $enquiry->id }}

Product: {{ $enquiry->product_name }}
Product link: {{ $enquiry->product_url }}
@foreach($enquiry->selected_options as $name => $value)
{{ $name }}: {{ $value }}
@endforeach

Customer: {{ $enquiry->name }}
Email: {{ $enquiry->email }}
Phone: {{ $enquiry->phone ?: 'Not supplied' }}
Company: {{ $enquiry->company ?: 'Not supplied' }}

Message:
{{ $enquiry->message ?: 'No additional message.' }}

This enquiry is also saved in your Stoflio backend under Product enquiries.
